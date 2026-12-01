import { describe, expect, expectTypeOf, it } from 'vitest'
import { detectLabelShift, detectThemes } from '@tides/awareness-engine'
import { type AwarenessSourceRow } from '../types/awareness-source-row.types'
import { MEMORY_THEME_LABELS, MOOD_WEIGHT_SIGNAL, MOOD_WORD_LABELS } from './awareness-signals'
import { toAwarenessEvents } from './to-awareness-events'

const row = (overrides: Partial<AwarenessSourceRow> = {}): AwarenessSourceRow => ({
  id: 'entry-1',
  capturedAt: new Date('2026-10-04T17:40:00.000Z'),
  localDayKey: '2026-10-04',
  moodSlot: 2,
  descriptor: '  Restless ',
  safetyFlag: false,
  memoryFact: null,
  ...overrides,
})

describe('[toAwarenessEvents]', () => {
  it('Given a plain row, should map id, time, kind, day, measures and the mood word as its dial slot', () => {
    expect(toAwarenessEvents([row()])).toEqual([
      {
        id: 'entry-1',
        at: '2026-10-04T17:40:00.000Z',
        kind: 'check-in',
        localDay: '2026-10-04',
        measures: { moodWeight: 2 },
        labels: { 'mood.word': ['2'] },
      },
    ])
  })

  it('Given a row without a local day or mood slot, should omit those fields', () => {
    const [event] = toAwarenessEvents([row({ localDayKey: null, moodSlot: null })])
    expect('localDay' in event!).toBe(false)
    expect(event!.measures).toEqual({})
  })

  it.each(['', '   '])('Given an entry kept with no mood (descriptor %j, no slot), should leave the mood-word family out', (descriptor) => {
    expect(toAwarenessEvents([row({ descriptor, moodSlot: null })])[0]!.labels).toEqual({})
  })

  it('Given an entry kept with no mood and a memory fact, should keep its themes and leave only the mood word out', () => {
    const labels = toAwarenessEvents([row({ descriptor: '', moodSlot: null, memoryFact: { themes: ['work'] } })])[0]!.labels
    expect(labels).toEqual({ 'memory.theme': ['work'] })
  })

  it.each([0, 1, 2, 3, 4])('Given a stored slot %i, should label the word with that slot whatever the descriptor says', (slot) => {
    expect(toAwarenessEvents([row({ moodSlot: slot, descriptor: 'anything' })])[0]!.labels).toEqual({ 'mood.word': [String(slot)] })
  })

  it.each([
    ['restless', '3'],
    ['inquieto', '3'],
    ['  Radiante ', '0'],
    ['a gusto', '1'],
    ['contente', '1'],
    ['triste', '4'],
    ['sad', '4'],
  ])('Given no slot and the descriptor %j in any locale, should recover slot %s', (descriptor, label) => {
    expect(toAwarenessEvents([row({ moodSlot: null, descriptor })])[0]!.labels).toEqual({ 'mood.word': [label] })
  })

  it('Given the same feeling written in two locales, should carry one label', () => {
    const [english, spanish] = toAwarenessEvents([
      row({ id: 'a', moodSlot: null, descriptor: 'restless' }),
      row({ id: 'b', moodSlot: null, descriptor: 'inquieto' }),
    ])
    expect(english!.labels!['mood.word']).toEqual(spanish!.labels!['mood.word'])
  })

  it('Given a slot outside the dial, should fall back to the descriptor', () => {
    expect(toAwarenessEvents([row({ moodSlot: 9, descriptor: 'triste' })])[0]!.labels).toEqual({ 'mood.word': ['4'] })
  })

  it('Given a free word the dial does not know, should keep the mood-word family, empty', () => {
    expect(toAwarenessEvents([row({ moodSlot: null, descriptor: 'zzz' })])[0]!.labels).toEqual({ 'mood.word': [] })
  })

  it('Given no memory fact, should leave the memory theme family absent', () => {
    const labels = toAwarenessEvents([row({ memoryFact: null })])[0]!.labels!
    expect('memory.theme' in labels).toBe(false)
  })

  it('Given a memory fact with nothing in it, should hold the memory theme family empty', () => {
    const labels = toAwarenessEvents([row({ memoryFact: { themes: [] } })])[0]!.labels!
    expect(labels['memory.theme']).toEqual([])
  })

  it('Given themes outside the vocabulary, should drop them and keep the known ones', () => {
    const labels = toAwarenessEvents([row({ memoryFact: { themes: ['Work', 'not-a-theme', 7, 'sleep'] } })])[0]!.labels!
    expect(labels['memory.theme']).toEqual(['work', 'sleep'])
  })

  it('Given keywords stored on the memory fact, should never carry them into an event', () => {
    const labels = toAwarenessEvents([
      row({ memoryFact: { themes: ['work'], keywords: [' Garden '] } as unknown as AwarenessSourceRow['memoryFact'] }),
    ])[0]!.labels!
    expect(Object.keys(labels).sort()).toEqual(['memory.theme', 'mood.word'])
    expect(JSON.stringify(labels)).not.toContain('garden')
  })

  it('Given Json columns of the wrong shape, should read them as empty', () => {
    const labels = toAwarenessEvents([row({ memoryFact: { themes: { a: 1 } } })])[0]!.labels!
    expect(labels['memory.theme']).toEqual([])
  })

  it('Given a safety-flagged row, should drop it entirely', () => {
    const events = toAwarenessEvents([row({ id: 'a' }), row({ id: 'b', safetyFlag: true }), row({ id: 'c' })])
    expect(events.map((event) => event.id)).toEqual(['a', 'c'])
  })

  it('Given a row that carries reflection text, should never read it or emit it', () => {
    const risky = {
      ...row({ memoryFact: { themes: ['work'] } }),
      get reflection(): string {
        throw new Error('reflection was read')
      },
    } as AwarenessSourceRow
    const events = toAwarenessEvents([risky])
    expect(JSON.stringify(events)).not.toContain('reflection')
    expect(Object.keys(events[0]!).sort()).toEqual(['at', 'id', 'kind', 'labels', 'localDay', 'measures'])
  })

  it('Given the source row type, should not declare any text field', () => {
    expectTypeOf<AwarenessSourceRow>().not.toHaveProperty('reflection')
    expectTypeOf<AwarenessSourceRow>().not.toHaveProperty('text')
  })

  it('Given the signal constants, should match the event kind, measures and label fields the mapper emits', () => {
    const [event] = toAwarenessEvents([row({ memoryFact: { themes: ['work'] } })])
    expect(event!.kind).toBe(MOOD_WEIGHT_SIGNAL.eventKind)
    expect(event!.measures[MOOD_WEIGHT_SIGNAL.measure]).toBe(2)
    expect(event!.labels![MOOD_WORD_LABELS.labelField]).toEqual(['2'])
    expect(event!.labels![MEMORY_THEME_LABELS.labelField]).toEqual(['work'])
  })

  it('Given mapped events, should feed the engine theme detector', () => {
    const rows = Array.from({ length: 4 }, (_, index) =>
      row({
        id: `e${index}`,
        capturedAt: new Date(Date.UTC(2026, 9, 4 - index, 12)),
        memoryFact: { themes: ['work'] },
      }),
    )
    const themes = detectThemes({ events: toAwarenessEvents(rows), signal: MEMORY_THEME_LABELS, asOf: '2026-10-05T00:00:00.000Z' })
    expect(themes.map((theme) => [theme.label, theme.count])).toEqual([['work', 4]])
  })
})

describe('[toAwarenessEvents] a mood-word shift beside entries kept with no mood', () => {
  const AS_OF = '2026-10-31T00:00:00.000Z'
  const daysAgo = (days: number): Date => new Date(Date.parse(AS_OF) - days * 86_400_000 - 3_600_000)

  const baseline = Array.from({ length: 6 }, (_, index) =>
    row({ id: `base-${index}`, capturedAt: daysAgo(15 + index), localDayKey: null, moodSlot: 2 }),
  )
  const earlierRecent = row({ id: 'recent-early', capturedAt: daysAgo(10), localDayKey: null, moodSlot: 2 })
  const lateRecent = (overrides: Partial<AwarenessSourceRow>) =>
    Array.from({ length: 5 }, (_, index) =>
      row({ id: `recent-late-${index}`, capturedAt: daysAgo(1 + index), localDayKey: null, ...overrides }),
    )

  const moodWordShifts = (rows: AwarenessSourceRow[]) =>
    detectLabelShift({ events: toAwarenessEvents(rows), signal: MOOD_WORD_LABELS, asOf: AS_OF }).map(
      (shift) => `${shift.label}:${shift.direction}`,
    )

  it('Given recent pages written with no mood, should read no shift in the moods that were chosen', () => {
    const rows = [...baseline, earlierRecent, ...lateRecent({ moodSlot: null, descriptor: '' })]

    expect(moodWordShifts(rows)).toEqual([])
  })

  it('Given recent entries that chose another mood, should read the same shift as before', () => {
    const rows = [...baseline, earlierRecent, ...lateRecent({ moodSlot: 0, descriptor: 'radiant' })]

    expect(moodWordShifts(rows)).toContain('2:less')
  })
})
