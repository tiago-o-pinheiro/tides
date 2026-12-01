import { describe, expect, it } from 'vitest'
import { entryLanguageOf, functionWordHits, readingLanguageHolds, replyLanguageHolds } from './reading-language'

const ES_ENTRY =
  'No puedo más. Llevo tres semanas durmiendo cuatro horas y hoy me he echado a llorar en el coche antes de entrar a la oficina.'
const PT_ENTRY = 'Faz um mês que eu tô em dois empregos pra conseguir pagar o aluguel. Hoje chorei no ônibus.'
const EN_ENTRY = 'Sold the car in the end. A neighbour gave me £1,400 for it, as it is, and I took the bus.'
const CA_ENTRY = 'Avui he anat a la platja amb la meva germana i hem parlat molt de la mare.'

const ES_READING = [
  'Llorar en el coche antes de entrar',
  'Tres semanas durmiendo cuatro horas. Y hoy te has echado a llorar en el coche, antes de entrar a la oficina.',
]
const EN_READING = [
  'Crying in the car before work',
  'Three weeks of four-hour nights. And today you cried in the car before you went into the office.',
  'What was the first thing you did after that?',
]
const EN_READING_OF_EN_ENTRY = [
  'The car, sold to a neighbour',
  'You sold it to a neighbour, just as it was, and then you were on the bus.',
  'What did you do on the bus?',
]
const PT_READING = [
  'Dois empregos e o aluguel',
  'Um mês em dois empregos pra pagar o aluguel. E hoje, o caminho de volta chorando no ônibus.',
]
const ES_READING_OF_PT_ENTRY = [
  'Dos empleos y el alquiler',
  'Un mes con dos empleos para pagar el alquiler. Y hoy has llorado en el autobús de vuelta.',
]
const ES_READING_IN_OTHER_WORDS = [
  'Tres semanas así',
  'Hasta hoy, tres semanas con cuatro horas de sueño; ya no puedes más, y nadie lo ha visto.',
]
const ES_READING_OF_CA_ENTRY = [
  'La playa con tu hermana',
  'Hoy has ido a la playa con tu hermana, y habéis hablado mucho de vuestra madre.',
]

const holds = (parts: readonly string[], locale: 'es' | 'pt-br' | 'en', entry: string, earlierWords: string[] = []) =>
  readingLanguageHolds(parts, { locale, entry, earlierWords })

describe('[readingLanguageHolds]', () => {
  it.each([
    ['a Spanish reading for es', ES_READING, 'es', ES_ENTRY],
    ['a Portuguese reading for pt-br', PT_READING, 'pt-br', PT_ENTRY],
    ['an English reading for en', EN_READING_OF_EN_ENTRY, 'en', EN_ENTRY],
    ['an es app, an English entry and an English reading', EN_READING_OF_EN_ENTRY, 'es', EN_ENTRY],
    ['a pt-br app, a Spanish entry and a Spanish reading', ES_READING_IN_OTHER_WORDS, 'pt-br', ES_ENTRY],
    ['a pt-br app, a Spanish entry and a Portuguese reading', PT_READING, 'pt-br', ES_ENTRY],
    ['an es app, a Catalan entry and a Spanish reading', ES_READING_OF_CA_ENTRY, 'es', CA_ENTRY],
  ] as const)('Given %s, should hold', (_label, parts, locale, entry) => {
    expect(holds(parts, locale, entry)).toBe(true)
  })

  it.each([
    ['an es app, a Spanish entry and an English reading', EN_READING, 'es', ES_ENTRY],
    ['a pt-br app, a Portuguese entry and an English reading', EN_READING, 'pt-br', PT_ENTRY],
    ['a pt-br app, a Portuguese entry and a Spanish reading', ES_READING_OF_PT_ENTRY, 'pt-br', PT_ENTRY],
    ['an es app, a Spanish entry and a Portuguese reading', PT_READING, 'es', ES_ENTRY],
    ['an en app, an English entry and a Spanish reading', ES_READING, 'en', EN_ENTRY],
  ] as const)('Given %s, should not hold', (_label, parts, locale, entry) => {
    expect(holds(parts, locale, entry)).toBe(false)
  })

  it('Given a short entry with too few words to tell its language, should fall back to the locale', () => {
    expect(entryLanguageOf('Bien. Cansancio.')).toBeNull()
    expect(holds(EN_READING_OF_EN_ENTRY, 'es', 'Bien. Cansancio.')).toBe(false)
    expect(holds(ES_READING, 'es', 'Bien. Cansancio.')).toBe(true)
    expect(holds(ES_READING_IN_OTHER_WORDS, 'pt-br', 'Bem.')).toBe(false)
  })

  it('Given a Spanish reading whose question alone is in English, should not hold', () => {
    expect(holds([...ES_READING, 'What did you do when you got to the office?'], 'es', ES_ENTRY)).toBe(false)
  })

  it('Given English words they wrote themselves, given back inside a Spanish reading, should hold', () => {
    const entry = 'Mi jefa me ha dicho "you are doing great, keep it up with the team" y no sé qué pensar.'
    const parts = [
      'Lo que te ha dicho tu jefa',
      'Tu jefa te ha dicho you are doing great, keep it up with the team, y no sabes qué pensar.',
    ]
    expect(holds(parts, 'es', entry)).toBe(true)
  })

  it('Given their words from an earlier passage, should not count them against the reading', () => {
    const passage = 'The garage wants £900 for the clutch and the brakes.'
    const parts = ['El coche, vendido', 'Hace dos semanas: the garage wants for the clutch and the brakes.']
    expect(holds(parts, 'es', ES_ENTRY, [passage])).toBe(true)
    expect(holds(parts, 'es', ES_ENTRY)).toBe(false)
  })

  it('Given too few function words in the reading to tell, should hold rather than fail', () => {
    expect(holds(['The car', 'Vendido, por fin.'], 'es', '')).toBe(true)
  })
})

describe('[entryLanguageOf]', () => {
  it.each([
    [ES_ENTRY, 'es'],
    [PT_ENTRY, 'pt-br'],
    [EN_ENTRY, 'en'],
  ] as const)('Given an entry, should name its language', (entry, language) => {
    expect(entryLanguageOf(entry)).toBe(language)
  })
})

describe('[functionWordHits]', () => {
  it('Given Spanish and Portuguese text, should tell them apart', () => {
    const none = new Set<string>()
    expect(functionWordHits(ES_READING_OF_PT_ENTRY.join(' '), none)['pt-br']).toBe(0)
    expect(functionWordHits(PT_READING.join(' '), none).es).toBe(0)
  })

  it('Given a quoted span, should not count the words inside it', () => {
    expect(functionWordHits('Te dijo «what is the point of this» y te fuiste.', new Set()).en).toBe(0)
  })
})

describe('[replyLanguageHolds]', () => {
  it.each([
    ['es', 'You need more time.'],
    ['en', 'Necesitas más tiempo.'],
    ['pt-br', 'Necesitas más tiempo.'],
  ] as const)('Given an %s entry and the short answer %j in another language, should reject it', (locale, text) => {
    expect(replyLanguageHolds(text, locale)).toBe(false)
  })

  it.each([
    ['es', 'Marta.'],
    ['en', 'Marta.'],
    ['es', 'Necesitas más tiempo.'],
    ['en', 'You need more time.'],
  ] as const)('Given an %s entry and the answer %j, should hold', (locale, text) => {
    expect(replyLanguageHolds(text, locale)).toBe(true)
  })

  it('Given names that start with a function word, should not count them', () => {
    expect(replyLanguageHolds('El Paso, Las Vegas and Los Angeles.', 'en')).toBe(true)
    expect(replyLanguageHolds('You went to Las Vegas, then to El Paso.', 'en')).toBe(true)
  })

  it('Given a sentence-initial function word that is not a name, should still count it', () => {
    expect(functionWordHits('El trabajo ha sido largo.', new Set()).es).toBe(2)
    expect(replyLanguageHolds('El trabajo ha sido largo.', 'en')).toBe(false)
  })
})
