import { describe, expect, it } from 'vitest'
import {
  PASSAGE_CHARS_MAX,
  PASSAGE_SENTENCES_MAX,
  PASSAGE_SENTENCE_MAX_CHARS,
  echoCadenceAllows,
  passageSentences,
  selectEarlierPassages,
  splitPassageSentences,
  type PriorReadingRecord,
  type ReadingCandidate,
  type ReadingLabelRef,
  type SelectEarlierPassagesInput,
} from './_reading-passages'

const DAY_MS = 86_400_000
const NOW = new Date('2026-10-21T21:00:00.000Z')
const daysAgo = (days: number): Date => new Date(NOW.getTime() - days * DAY_MS)
const dayKeyOf = (days: number): string => daysAgo(days).toISOString().slice(0, 10)

const candidate = (id: string, days: number, overrides: Partial<ReadingCandidate> = {}): ReadingCandidate => ({
  id,
  capturedAt: daysAgo(days),
  localDayKey: dayKeyOf(days),
  reflection: `Entrada ${id}.`,
  safetyFlag: false,
  keywords: [],
  openThread: null,
  labels: [],
  ...overrides,
})

const label = (id: string, kind: string, phrases: string[]): ReadingLabelRef => ({
  id,
  kind,
  key: id,
  display: kind === 'theme' ? null : (phrases[0] ?? null),
  phrases,
})

const prior = (days: number, echoSourceId: string | null = null, echoText: string | null = null): PriorReadingRecord => ({
  moodEntryId: `reading-${days}`,
  createdAt: daysAgo(days),
  echoSourceId,
  echoText: echoSourceId === null ? null : echoText,
})

const TODAY: SelectEarlierPassagesInput['today'] = {
  id: 'today',
  localDayKey: dayKeyOf(0),
  capturedAt: NOW,
  keywords: ['reunión de los martes', 'Marta'],
  labels: [],
}

const select = (
  candidates: readonly ReadingCandidate[],
  priorReadings: readonly PriorReadingRecord[] = [],
  today: SelectEarlierPassagesInput['today'] = TODAY,
) => selectEarlierPassages({ today, candidates, priorReadings, now: NOW })

const idsOf = (passages: ReturnType<typeof select>): string[] => passages.map((passage) => passage.moodEntryId)

describe('[selectEarlierPassages] ranking', () => {
  it('Given a thread member and a newer keyword match, should rank the thread first', () => {
    const passages = select([
      candidate('keyword-newer', 2, { keywords: ['Marta'] }),
      candidate('thread-older', 20, {
        keywords: ['reunión de los martes', 'actas'],
        openThread: { label: 'pedir que otra persona lleve las actas', feeling: 'cansancio' },
      }),
    ])

    expect(idsOf(passages)).toEqual(['thread-older', 'keyword-newer'])
  })

  it('Given a thread whose overlap with today sits only on another member, should still treat both as thread', () => {
    const passages = select([
      candidate('loose-keyword', 1, { keywords: ['marta'] }),
      candidate('thread-a', 30, {
        keywords: ['actas', 'Reunión de los martes'],
        openThread: { label: 'las actas', feeling: 'peso' },
      }),
      candidate('thread-b', 25, { keywords: ['actas'], openThread: { label: 'las actas', feeling: 'peso' } }),
    ])

    expect(idsOf(passages)).toEqual(['thread-b', 'thread-a'])
  })

  it('Given two keyword matches, should prefer more shared keys and then the newer entry', () => {
    expect(
      idsOf(
        select([
          candidate('one-key-newest', 1, { keywords: ['Marta'] }),
          candidate('two-keys', 9, { keywords: ['Marta', 'reunión de los martes'] }),
          candidate('one-key-older', 5, { keywords: ['marta'] }),
        ]),
      ),
    ).toEqual(['two-keys', 'one-key-newest'])
  })

  it('Given keys that differ only by case, punctuation or a trailing s, should match', () => {
    expect(idsOf(select([candidate('folded', 4, { keywords: ['MARTAS!'] })]))).toEqual(['folded'])
  })

  it('Given words that differ by more than case, accents, punctuation or a plural, should never match by stem', () => {
    expect(select([candidate('stem', 4, { keywords: ['Reuniones semanales'] })])).toEqual([])
  })

  it('Given more than two matches, should offer at most two', () => {
    const many = ['a', 'b', 'c', 'd'].map((id, index) => candidate(id, index + 1, { keywords: ['Marta'] }))
    expect(select(many)).toHaveLength(2)
  })

  it('Given candidates that share only themes or nothing, should offer nothing', () => {
    expect(select([candidate('unrelated', 3, { keywords: ['perro', 'parque'] })])).toEqual([])
  })

  it('Given today has no keys, should offer nothing', () => {
    expect(select([candidate('a', 3, { keywords: ['Marta'] })], [], { ...TODAY, keywords: [] })).toEqual([])
  })
})

describe('[selectEarlierPassages] single-word matching', () => {
  const english = (keywords: string[]): SelectEarlierPassagesInput['today'] => ({ ...TODAY, keywords })

  it('Given phrases that share one content word, should match on that word', () => {
    expect(idsOf(select([candidate('meeting', 14, { keywords: ['meeting', 'silence'] })], [], english(['tuesday meeting'])))).toEqual([
      'meeting',
    ])
    expect(
      idsOf(select([candidate('laura', 14, { keywords: ['sister laura', 'sunday lunch'] })], [], english(['call from laura']))),
    ).toEqual(['laura'])
  })

  it('Given words that differ only by case, accents, punctuation or a possessive, should match', () => {
    expect(idsOf(select([candidate('folded', 6, { keywords: ['São Paulo, again!'] })], [], english(['the sao paulo trip'])))).toEqual([
      'folded',
    ])
    expect(idsOf(select([candidate('possessive', 9, { keywords: ["Dad's flat"] })], [], english(['clearing the flat'])))).toEqual([
      'possessive',
    ])
  })

  it('Given a candidate whose open thread names what today names, should match on the thread label', () => {
    const roommate = candidate('roommate', 8, {
      keywords: ['moving out', 'roommate'],
      openThread: { label: "telling Priya I'm moving out", feeling: 'nervios' },
    })
    expect(idsOf(select([roommate], [], english(['note on the fridge', 'blue sofa', 'priya'])))).toEqual(['roommate'])
  })

  it.each([
    ['a feeling or a part of the day', ['rest', 'morning'], ['morning', 'no rush', 'start of day']],
    ['tiredness', ['tiredness', 'rest'], ['tiredness after resting', 'rest']],
    ['a family role on two different matters', ["dad's flat", 'wardrobe'], ["dad's operation", 'hospital visit']],
    ['an area of life', ['new job', 'kind colleagues'], ['work pressure', 'job offer']],
    ['an occasion and its food', ["mum's birthday", 'lemon cake', 'eating alone'], ["jonah's birthday", 'cake', 'eating cake']],
  ])('Given days that share only %s, should keep them apart', (_label, earlier, today) => {
    expect(select([candidate('bland', 5, { keywords: earlier })], [], english(today))).toEqual([])
  })

  it('Given today holds only generic words, should offer nothing', () => {
    expect(select([candidate('a', 3, { keywords: ['Marta'] })], [], english(['a quiet day', 'feeling comfortable']))).toEqual([])
  })
})

describe('[selectEarlierPassages] eligibility', () => {
  it('Given a flagged entry, should never offer it, even when it matches best', () => {
    expect(
      idsOf(
        select([
          candidate('flagged', 2, { keywords: ['Marta', 'reunión de los martes'], safetyFlag: true }),
          candidate('fine', 8, { keywords: ['Marta'] }),
        ]),
      ),
    ).toEqual(['fine'])
  })

  it('Given today itself, another entry on the same local day, an empty entry or one outside the window, should skip them', () => {
    expect(
      select([
        candidate('today', 0, { keywords: ['Marta'] }),
        candidate('same-day', 0.1, { keywords: ['Marta'], localDayKey: dayKeyOf(0) }),
        candidate('empty', 3, { keywords: ['Marta'], reflection: '   ' }),
        candidate('too-old', 61, { keywords: ['Marta'] }),
      ]),
    ).toEqual([])
  })

  it('Given a sentence quoted within thirty days, should not offer that sentence again but may offer others of the entry', () => {
    const quoted = candidate('quoted', 3, {
      keywords: ['Marta'],
      reflection: 'Marta llamó por la mañana. Colgué sin decir nada.',
    })
    const passages = select([quoted], [prior(29, 'quoted', 'Marta llamó por la mañana.'), prior(2)])
    expect(passages).toHaveLength(1)
    expect(passages[0]?.sentences).toEqual(['Colgué sin decir nada.'])
  })

  it('Given every sentence of an entry already quoted, should offer nothing from it', () => {
    const quoted = candidate('quoted', 3, { keywords: ['Marta'], reflection: 'Marta llamó.' })
    expect(select([quoted], [prior(10, 'quoted', 'Marta llamó.')])).toEqual([])
  })

  it('Given a sentence quoted more than thirty days ago, should allow it again', () => {
    const quoted = candidate('quoted', 40, { keywords: ['Marta'], reflection: 'Marta llamó.' })
    expect(idsOf(select([quoted], [prior(31, 'quoted', 'Marta llamó.'), prior(1)]))).toEqual(['quoted'])
  })
})

describe('[selectEarlierPassages] label identity', () => {
  const todayWithLabels = (labels: ReadingLabelRef[], keywords: string[] = []) => ({ ...TODAY, keywords, labels })

  it('Given an entry that shares a person label and a newer keyword match, should rank the label first', () => {
    const marta = label('l-marta', 'person', ['Marta'])
    const passages = select(
      [
        candidate('keyword-newer', 1, { keywords: ['reunión de los martes'] }),
        candidate('label-older', 30, { labels: [marta], keywords: [] }),
      ],
      [],
      todayWithLabels([marta], ['reunión de los martes']),
    )
    expect(idsOf(passages)).toEqual(['label-older', 'keyword-newer'])
  })

  it('Given two label matches, should prefer the person over the theme', () => {
    const work = label('l-work', 'theme', ['trabajo'])
    const marta = label('l-marta', 'person', ['Marta'])
    const passages = select(
      [candidate('theme-newer', 1, { labels: [work] }), candidate('person-older', 9, { labels: [marta] })],
      [],
      todayWithLabels([work, marta]),
    )
    expect(idsOf(passages)).toEqual(['person-older', 'theme-newer'])
  })

  it('Given no label of today but a candidate label named in today keywords, should still rank it above plain overlap', () => {
    const marta = label('l-marta', 'person', ['Marta'])
    const passages = select(
      [
        candidate('plain', 1, { keywords: ['reunión de los martes'] }),
        candidate('named', 20, { labels: [marta] }),
      ],
      [],
      todayWithLabels([], ['Marta', 'reunión de los martes']),
    )
    expect(idsOf(passages)).toEqual(['named', 'plain'])
  })

  it('Given today has labels but no keywords, should still offer label matches', () => {
    const marta = label('l-marta', 'person', ['Marta'])
    expect(idsOf(select([candidate('named', 5, { labels: [marta] })], [], todayWithLabels([marta])))).toEqual(['named'])
  })

  it('Given a long entry that shares a label, should pick the sentences around its mention', () => {
    const marta = label('l-marta', 'person', ['Marta'])
    const reflection =
      'Empecé el día tarde. Desayuné algo rápido. Salí corriendo. Llegué justo. Marta me pidió las actas. Dije que sí. Luego volví a casa.'
    const passages = select([candidate('long', 5, { labels: [marta], reflection })], [], todayWithLabels([marta]))
    expect(passages[0]?.sentences).toContain('Marta me pidió las actas.')
  })
})

describe('[selectEarlierPassages] resumed thread', () => {
  it('Given a pinned thread source with no overlap, should offer it first, outside the window', () => {
    const source = candidate('source', 80, { reflection: 'Quiero dejar de llevar las actas.' })
    const other = candidate('other', 2, { keywords: ['Marta'] })
    const passages = selectEarlierPassages({
      today: TODAY,
      candidates: [other, source],
      priorReadings: [],
      pinnedThread: { sourceEntryId: 'source', label: 'dejar las actas' },
      now: NOW,
    })
    expect(idsOf(passages)).toEqual(['source', 'other'])
  })

  it('Given a pinned thread and the echo cadence closed, should offer only the pinned source', () => {
    const source = candidate('source', 10, { reflection: 'Quiero dejar de llevar las actas.' })
    const other = candidate('other', 2, { keywords: ['Marta'] })
    const recentEchoes = [prior(1, 'a'), prior(2, 'b'), prior(3, 'c'), prior(4, 'd')]
    const passages = selectEarlierPassages({
      today: TODAY,
      candidates: [other, source],
      priorReadings: recentEchoes,
      pinnedThread: { sourceEntryId: 'source', label: 'dejar las actas' },
      now: NOW,
    })
    expect(idsOf(passages)).toEqual(['source'])
  })
})

describe('[echoCadenceAllows]', () => {
  it('Given the previous reading carried an echo, should still allow today', () => {
    expect(echoCadenceAllows([prior(1, 'x'), prior(5)], NOW)).toBe(true)
    expect(idsOf(select([candidate('a', 3, { keywords: ['Marta'] })], [prior(1, 'x')]))).toEqual(['a'])
  })

  it('Given four echoes already this week, should block today', () => {
    expect(echoCadenceAllows([prior(1, 'w'), prior(2, 'x'), prior(3, 'y'), prior(6, 'z')], NOW)).toBe(false)
  })

  it('Given three echoes this week and an older one, should allow today', () => {
    expect(echoCadenceAllows([prior(1, 'w'), prior(3, 'x'), prior(6, 'y'), prior(8, 'z')], NOW)).toBe(true)
  })

  it('Given no prior readings, should allow today', () => {
    expect(echoCadenceAllows([], NOW)).toBe(true)
  })
})

describe('[splitPassageSentences]', () => {
  it('Given prose with closing quotes, ellipses and line breaks, should cut at the sentence ends', () => {
    expect(splitPassageSentences('Me dijo «ya está.» Yo callé… ¿Por qué?\nOtra línea sin punto')).toEqual([
      'Me dijo «ya está.»',
      'Yo callé…',
      '¿Por qué?',
      'Otra línea sin punto',
    ])
  })
})

describe('[passageSentences]', () => {
  const LONG = `${'palabra '.repeat(20).trim()}.`

  it('Given no anchor, should take whole sentences from the start within four sentences', () => {
    const reflection = 'Uno. Dos. Tres. Cuatro. Cinco.'
    expect(passageSentences(reflection, null)).toEqual(['Uno.', 'Dos.', 'Tres.', 'Cuatro.'])
    expect(PASSAGE_SENTENCES_MAX).toBe(4)
  })

  it('Given sentences past the character budget, should stop before the one that would cross it', () => {
    const reflection = [LONG, LONG, LONG].join(' ')
    const picked = passageSentences(reflection, null)
    expect(picked.join('').length).toBeLessThanOrEqual(PASSAGE_CHARS_MAX)
    expect(picked).toHaveLength(Math.floor(PASSAGE_CHARS_MAX / LONG.length))
  })

  it('Given a sentence too long to quote, should never offer it', () => {
    expect(passageSentences(`${'a'.repeat(PASSAGE_CHARS_MAX + 10)}. Corta.`, null)).toEqual(['Corta.'])
  })

  it('Given an anchor label, should take a contiguous window around the sentence that holds it', () => {
    const reflection = 'El lunes fui al médico. Nada nuevo. Otra vez la reunión de las actas. Marta habló. Me callé. Luego cené. Dormí mal.'
    expect(passageSentences(reflection, 'las actas de la reunión')).toEqual([
      'Nada nuevo.',
      'Otra vez la reunión de las actas.',
      'Marta habló.',
      'Me callé.',
    ])
  })

  it('Given an anchor no sentence holds, should fall back to the start', () => {
    expect(passageSentences('Uno. Dos.', 'jardinería')).toEqual(['Uno.', 'Dos.'])
  })
})

describe('[passageSentences] whole sentences only', () => {
  const rehearsed =
    'I have decided to accept the new job in Barcelona, which is only the sentence I rehearsed with the people at the office downtown, because the real decision, the one I keep not saying aloud, is to stay at my current job in Madrid.'

  it('Given a long sentence whose tail reverses its head, should offer it whole', () => {
    expect(rehearsed.length).toBeGreaterThan(220)
    expect(passageSentences(rehearsed, null)).toEqual([rehearsed])
  })

  it('Given a sentence within the passage budget, should never return a prefix of it', () => {
    const sentence = `${'Me quedé en casa esperando a Marta'}, ${'y al final dijo todo lo que habíamos hablado '.repeat(5).trim()}.`
    expect(sentence.length).toBeLessThanOrEqual(PASSAGE_SENTENCE_MAX_CHARS)
    expect(passageSentences(sentence, null)).toEqual([sentence])
  })

  it('Given a sentence over the passage budget, should drop it and keep the others', () => {
    const tooLong = `${'palabra, '.repeat(60).trim()} fin.`
    expect(tooLong.length).toBeGreaterThan(PASSAGE_SENTENCE_MAX_CHARS)
    expect(passageSentences(`${tooLong} Corta.`, null)).toEqual(['Corta.'])
  })

  it('Given any reflection, should return only sentences that appear whole in it', () => {
    const reflection = `${rehearsed} Luego cené, y dormí mal. ${'x'.repeat(450)}.`
    for (const sentence of passageSentences(reflection, null)) {
      expect(splitPassageSentences(reflection)).toContain(sentence)
    }
  })

  it('Given a sentence at the cap, should offer it, and one over the cap should be absent', () => {
    const atCap = `${'a'.repeat(PASSAGE_SENTENCE_MAX_CHARS - 1)}.`
    expect(passageSentences(atCap, null)).toEqual([atCap])
    expect(passageSentences(`${'a'.repeat(PASSAGE_SENTENCE_MAX_CHARS)}.`, null)).toEqual([])
  })
})

describe('[passageSentences] best match', () => {
  it('Given no label anchor, should centre the window on the sentence sharing the most match words', () => {
    const reflection = 'Uno aburrido. Dos aburrido. Tres aburrido. Cuatro aburrido. Cinco aburrido. Seis aburrido. Hablé con Marta de las actas. Siete aburrido.'
    const picked = passageSentences(reflection, null, { words: new Set(['marta', 'acta']) })
    expect(picked).toContain('Hablé con Marta de las actas.')
  })
})

describe('[selectEarlierPassages] evidence for a turn-2 answer', () => {
  const echoes = [prior(1, 'a'), prior(2, 'b'), prior(3, 'c'), prior(4, 'd')]
  const matching = candidate('m', 3, { keywords: ['Marta'], reflection: 'Marta llamó por la mañana.' })

  it('Given four echoed readings this week, should offer no echo but still give turn 2 its evidence', () => {
    expect(select([matching], echoes)).toEqual([])
    const evidence = selectEarlierPassages({ today: TODAY, candidates: [matching], priorReadings: echoes, purpose: 'evidence', now: NOW })
    expect(evidence.map((passage) => passage.moodEntryId)).toEqual(['m'])
  })

  it('Given a sentence already quoted as an echo, should still be evidence for turn 2', () => {
    const quoted = [prior(5, 'm', 'Marta llamó por la mañana.')]
    expect(select([matching], quoted)).toEqual([])
    const evidence = selectEarlierPassages({ today: TODAY, candidates: [matching], priorReadings: quoted, purpose: 'evidence', now: NOW })
    expect(evidence[0]?.sentences).toEqual(['Marta llamó por la mañana.'])
  })
})
