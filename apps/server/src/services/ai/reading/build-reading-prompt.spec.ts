import { createHash } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import { DAILY_SYSTEM_BASE } from '../build-prompt'
import {
  buildDailyReadingPrompt,
  buildDailyReadingSystemMessage,
  buildReadingLensBlock,
  readingOpeningsToAvoid,
  readingSizeOf,
  type DailyReadingPromptInput,
} from './build-reading-prompt'
import {
  READING_CBT_STANCE_BLOCK,
  READING_NEO_SPIRITUAL_STANCE_BLOCK,
  READING_PSYCHOANALYSIS_STANCE_BLOCK,
  buildDailyReadingSystemBase,
  buildReadingMindsetSystemBase,
  dailyReadingClosingTail,
} from './reading-prompt-text'

const fingerprint = (text: string): string => createHash('sha256').update(text).digest('hex').slice(0, 16)

const BASE_INPUT: DailyReadingPromptInput = {
  locale: 'es',
  descriptor: 'inquieto',
  intensity: 4,
  reflection: '  Hoy he empezado en el trabajo nuevo.  ',
  weather: null,
  moonPhase: null,
  moment: null,
  sky: null,
  earlier: [],
  recentReadings: [],
}

describe('[reading prompt text] guarded in code', () => {
  it.each([
    ['en', '30610d108f7bba70', '97e6130ad347996a', '60672d038961d957'],
    ['es', 'e57f67b94b95aeb0', 'a8c3d58d602649e2', '2ca435824b9a4de8'],
    ['pt-br', '4ea749d244837f45', '5bccffb8ff553ecf', '60672d038961d957'],
  ] as const)(
    'Given %s, should be the insight daily text and closing line (2026-11-02, round 2 plus first-person quote rule) and the mindset text signed off on 2026-10-21',
    (locale, daily, mindset, tail) => {
      expect(fingerprint(buildDailyReadingSystemBase(locale))).toBe(daily)
      expect(fingerprint(buildReadingMindsetSystemBase(locale))).toBe(mindset)
      expect(fingerprint(dailyReadingClosingTail(locale))).toBe(tail)
    },
  )

  it('Given the stance blocks, should still be the signed-off text', () => {
    expect(fingerprint(READING_PSYCHOANALYSIS_STANCE_BLOCK)).toBe('9e58b1891c2f1db6')
    expect(fingerprint(READING_CBT_STANCE_BLOCK)).toBe('ae839d46a4ca889a')
    expect(fingerprint(READING_NEO_SPIRITUAL_STANCE_BLOCK)).toBe('79592fbcd4d7c8d0')
  })

  it('Given each locale, should name the language and its register', () => {
    expect(buildDailyReadingSystemBase('es')).toContain('Respond in Spanish (es-ES), informal register.')
    expect(buildDailyReadingSystemBase('pt-br')).toContain('Respond in Brazilian Portuguese, informal register.')
    expect(buildReadingMindsetSystemBase('en')).toContain('Respond in English, informal register.')
  })

  it.each([
    ['es', 'Spanish (es-ES)'],
    ['pt-br', 'Brazilian Portuguese'],
    ['en', 'English'],
  ] as const)('Given %s, should keep every field, strands included, in its language', (locale, language) => {
    expect(buildDailyReadingSystemBase(locale)).toContain(
      `- Every field, strands included, uses ${language}. Never translate their words.`,
    )
  })

  it('Given Spanish only, should ask for the pretérito perfecto in the Voice section and the closing line', () => {
    expect(buildDailyReadingSystemBase('es')).toContain('Voice:\n- Today takes the pretérito perfecto')
    expect(dailyReadingClosingTail('es')).toContain('Spanish: today’s completed events are perfecto, including lead and question.')
    for (const locale of ['pt-br', 'en'] as const) {
      expect(buildDailyReadingSystemBase(locale)).not.toContain('pretérito')
      expect(dailyReadingClosingTail(locale)).not.toContain('perfecto')
    }
  })

  it.each([
    ['es', '«…»'],
    ['pt-br', '«…»'],
    ['en', '"…"'],
  ] as const)('Given %s, should ask for the first person in quotation marks %s or the second person', (locale, marks) => {
    const base = buildDailyReadingSystemBase(locale)
    expect(base).toContain(`address the person in the second person. First-person wording is allowed only inside an exact quotation of their own words, enclosed in ${marks}.`)
    expect(base).toContain('The ban on "I" and "we" applies to your own voice, not these quotations.')
    expect(base).toContain('no "I" or "we" in your own voice (quotations excepted)')
    expect(base.indexOf('First-person wording is allowed only')).toBeGreaterThan(base.indexOf('Voice:'))
  })

  it.each(['es', 'pt-br', 'en'] as const)('Given %s, should read care first and end the closing line on the gender rule', (locale) => {
    expect(buildDailyReadingSystemBase(locale)).toContain('Care first. Before choosing any insight')
    expect(dailyReadingClosingTail(locale).endsWith('\nGender: no adjective, participle or pronoun assigns the reader a gender.')).toBe(true)
  })

  it.each([
    ['es', 'Cadaqués'],
    ['pt-br', 'administração do prédio'],
    ['en', 'Pepper'],
  ] as const)('Given %s, should open the exemplars with its own first exemplar only', (locale, place) => {
    const base = buildDailyReadingSystemBase(locale)
    expect(['Cadaqués', 'administração do prédio', 'Pepper'].filter((other) => base.includes(other))).toEqual([place])
    expect(base).not.toContain('San Andrés')
  })
})

describe('[buildDailyReadingSystemMessage]', () => {
  it('Given gestalt or no lens, should be the base alone', () => {
    expect(buildDailyReadingSystemMessage('es', 'gestalt')).toBe(buildDailyReadingSystemBase('es'))
    expect(buildDailyReadingSystemMessage('es')).toBe(buildDailyReadingSystemBase('es'))
  })

  it.each([
    ['psychoanalysis', READING_PSYCHOANALYSIS_STANCE_BLOCK],
    ['cbt', READING_CBT_STANCE_BLOCK],
    ['neo-spiritual', READING_NEO_SPIRITUAL_STANCE_BLOCK],
  ] as const)('Given %s, should append the new stance block after a blank line', (lens, block) => {
    expect(buildReadingLensBlock(lens)).toBe(block)
    expect(buildDailyReadingSystemMessage('pt-br', lens)).toBe(`${buildDailyReadingSystemBase('pt-br')}\n\n${block}`)
  })

  it('Given the new message, should never carry the shipped daily base or its extraction rider', () => {
    const message = buildDailyReadingSystemMessage('en', 'cbt')
    expect(message).not.toContain(DAILY_SYSTEM_BASE('en').slice(0, 80))
    expect(message).not.toContain('"memory"')
  })
})

describe('[readingSizeOf]', () => {
  it.each([
    [20, 'short'],
    [35, 'short'],
    [36, 'medium'],
    [150, 'medium'],
    [151, 'long'],
  ] as const)('Given %i words, should be %s', (count, size) => {
    expect(readingSizeOf(Array.from({ length: count }, () => 'palabra').join(' '))).toBe(size)
  })
})

describe('[buildDailyReadingPrompt]', () => {
  it('Given only the entry, should drop every absent line and block and keep the entry between the markers', () => {
    expect(buildDailyReadingPrompt(BASE_INPUT)).toBe(
      [
        'Word they chose: "inquieto" — felt a lot (4 of 5)\nSize: short',
        'Today they wrote:\n<<<\nHoy he empezado en el trabajo nuevo.\n>>>',
        dailyReadingClosingTail('es'),
      ].join('\n\n'),
    )
  })

  it('Given a resumed thread, should add the one line after the entry and none without it', () => {
    const prompt = buildDailyReadingPrompt({ ...BASE_INPUT, resumedThread: { label: 'la mudanza' } })

    expect(prompt.split('"Retomando: la mudanza"')).toHaveLength(2)
    expect(prompt.indexOf('>>>')).toBeLessThan(prompt.indexOf('For this resumed entry,'))
    expect(buildDailyReadingPrompt({ ...BASE_INPUT, resumedThread: null })).toBe(buildDailyReadingPrompt(BASE_INPUT))
  })

  it('Given labels, should render one Labels line after the header and cap them at six', () => {
    const prompt = buildDailyReadingPrompt({
      ...BASE_INPUT,
      labels: ['trabajo', ' Marta ', '', 'Madrid', 'familia', 'cansancio', 'casa', 'séptima'],
    })

    expect(prompt).toContain('Labels: trabajo · Marta · Madrid · familia · cansancio · casa\n\n')
    expect(prompt).not.toContain('séptima')
  })

  it('Given no labels, should not render a Labels line', () => {
    expect(buildDailyReadingPrompt({ ...BASE_INPUT, labels: [] })).toBe(buildDailyReadingPrompt(BASE_INPUT))
    expect(buildDailyReadingPrompt(BASE_INPUT)).not.toContain('Labels:')
  })

  it('Given every input, should render the lines and blocks in the spec order', () => {
    const prompt = buildDailyReadingPrompt({
      ...BASE_INPUT,
      moment: { weekday: 'Thursday', partOfDay: 'night', localTime: '21:40', minutesFromSunrise: null, minutesFromSunset: null },
      weather: { temperatureC: 17, weatherCode: 0, cloudCoverPct: 0, precipitationMm: 0 },
      returningTo: { label: 'pedir que otra persona lleve las actas', keptWhen: 'ayer' },
      earlier: [
        { letter: 'A', when: 'hace dos semanas', sentences: ['Otra vez la misma reunión.', 'Marta habla.'] },
        { letter: 'B', when: 'anoche', dream: true, sentences: ['Estaba en la oficina vieja.'] },
      ],
      recentReadings: [
        { title: 'Una comida larga', began: 'Una comida larga con las compañeras', asked: '¿De qué os habéis reído más?' },
        { title: 'El día del banco', began: 'La llamada al banco', asked: null },
        { title: 'Un día antiguo', began: 'Lo que pasó' },
      ],
    })
    const lines = prompt.split('\n')
    expect(lines.slice(0, 5).map((line) => line.split(':')[0])).toEqual([
      'Moment',
      'Word they chose',
      'Size',
      'Sky',
      'Returning to (they chose this)',
    ])
    expect(prompt).toContain('Returning to (they chose this): "pedir que otra persona lleve las actas", kept ayer')
    expect(prompt).toContain(
      'Earlier, in their words (picked because they share something with today; you decide whether it is the same matter):\n[A] hace dos semanas\nA1 "Otra vez la misma reunión."\nA2 "Marta habla."\n[B] anoche · dream\nB1 "Estaba en la oficina vieja."',
    )
    expect(prompt).toContain(
      'Recent readings (yours, for you only):\n- title "Una comida larga" · began "Una comida larga con las compañeras" · asked "¿De qué os habéis reído más?"\n- title "El día del banco" · began "La llamada al banco" · asked none\n- title "Un día antiguo" · began "Lo que pasó"\n\n',
    )
    expect(prompt.endsWith(`\n\n${dailyReadingClosingTail('es')}`)).toBe(true)
  })

  it('Given recent readings, should list how their questions and titles began, after the recent readings', () => {
    const prompt = buildDailyReadingPrompt({
      ...BASE_INPUT,
      recentReadings: [
        { title: 'Un día en casa', began: 'En casa', asked: '¿En qué momento has salido?' },
        { title: 'Un día largo', began: 'Largo', asked: '¿en qué momento te has reído?' },
        { title: 'Lisboa, sin respuesta', began: 'Lisboa', asked: null },
        { title: 'Lo de antes', began: 'Antes' },
      ],
    })

    expect(prompt).toContain(
      '- title "Lo de antes" · began "Antes"\n\nOpenings to avoid:\n- questions: "¿En qué momento"\n- titles: "Un día" · "Lisboa, sin" · "Lo de"\n\n',
    )
  })

  it('Given no recent readings, should send no openings block', () => {
    expect(buildDailyReadingPrompt(BASE_INPUT)).not.toContain('Openings to avoid')
  })

  it('Given the reading prompt, should send none of the lines the shipped prompt counted with', () => {
    const prompt = buildDailyReadingPrompt(BASE_INPUT)
    expect(prompt).not.toMatch(/Since their last entry|Their own recent pattern|Also in the air|Their reflection:/)
  })
})

describe('[readingOpeningsToAvoid]', () => {
  it('Given recent readings, should take three words of each question and two of each title, once each', () => {
    expect(
      readingOpeningsToAvoid([
        { title: 'The car, sold', began: 'You sold', asked: 'What did you tell her?' },
        { title: 'The car again', began: 'Again', asked: 'what did you say?' },
        { title: 'Lisbon', began: 'Lisbon', asked: 'Who?' },
      ]),
    ).toEqual({ questions: ['What did you', 'Who'], titles: ['The car', 'Lisbon'] })
  })
})
