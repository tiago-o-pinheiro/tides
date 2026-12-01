import { describe, expect, it } from 'vitest'
import { parseReadingJson } from './parse-reading-json'

const OFFERED = new Set(['A1', 'A2', 'A3'])
const ENTRY =
  'Laura me ha llamado esta tarde. Hemos hablado de todo menos de la comida del domingo. Al colgar me he quedado con una sensación a medias.'

const parse = (value: unknown, locale: 'es' | 'en' | 'pt-br' = 'es', entry: string = ENTRY) =>
  parseReadingJson(JSON.stringify(value), { offeredRefs: OFFERED, locale, entry, earlierWords: [] })

const EN_READING = {
  care: false,
  title: 'The car, sold to a neighbour',
  paragraphs: ['You sold the car in the end, to a neighbour, for £1,400 as it is.'],
  echo: null,
  question: 'What was the chapter?',
}

const READING = {
  care: false,
  strands: ['la llamada de Laura', 'la comida del domingo'],
  title: 'La llamada de Laura, sin el domingo',
  paragraphs: [
    'Laura te ha llamado esta tarde, y habéis hablado de todo menos de la comida del domingo.',
    'Hoy ya os habláis, y el domingo sigue sin nombrarse.',
  ],
  echo: { same: 'Laura y la comida del domingo', ref: 'A3', lead: 'Hace dos semanas, Laura no te hablaba.', after: 1 },
  question: '¿Qué te gustaría decir tú primero?',
}

describe('[parseReadingJson]', () => {
  it('Given a full reading, should keep its parts and drop the echo\'s "same"', () => {
    const parsed = parse(READING)

    expect(parsed).toEqual({
      result: {
        shape: 'reading',
        care: false,
        strands: READING.strands,
        title: READING.title,
        paragraphs: READING.paragraphs,
        echo: { ref: 'A3', lead: 'Hace dos semanas, Laura no te hablaba.', after: 1 },
        question: '¿Qué te gustaría decir tú primero?',
      },
      notes: [],
    })
    expect(JSON.stringify(parsed)).not.toContain('Laura y la comida del domingo')
  })

  it('Given the old title and body shape, should accept it as a body-only reading', () => {
    expect(parse({ title: 'Un título', body: 'Un cuerpo.' })).toEqual({
      result: { shape: 'body', title: 'Un título', body: 'Un cuerpo.' },
      notes: [],
    })
  })

  it.each([
    ['no title', { ...READING, title: undefined }],
    ['no paragraphs', { ...READING, paragraphs: undefined, body: undefined }],
    ['empty paragraphs', { ...READING, paragraphs: ['  '] }],
    ['six paragraphs', { ...READING, paragraphs: ['a', 'b', 'c', 'd', 'e', 'f'] }],
    ['not an object', ['a']],
  ])('Given %s, should return null so the retry and the canned fallback take over', (_label, value) => {
    expect(parse(value)).toBeNull()
  })

  it('Given text that is not JSON, should return null', () => {
    expect(parseReadingJson('not json', { offeredRefs: OFFERED, locale: 'en', entry: '', earlierWords: [] })).toBeNull()
  })

  it('Given a ref that was never offered, should drop the echo and its lead and keep the paragraphs', () => {
    const parsed = parse({ ...READING, echo: { ...READING.echo, ref: 'B1' } })

    expect(parsed?.result).toMatchObject({ shape: 'reading', echo: null, paragraphs: READING.paragraphs })
    expect(parsed?.notes).toEqual(['echo-ref'])
  })

  it.each([0, 3, 1.5])('Given after=%s outside the paragraphs, should drop the echo', (after) => {
    const parsed = parse({ ...READING, echo: { ...READING.echo, after } })

    expect(parsed?.result).toMatchObject({ echo: null })
    expect(parsed?.notes).toEqual(['echo-after'])
  })

  it('Given a lead longer than one shown sentence allows, should drop the echo', () => {
    const parsed = parse({ ...READING, echo: { ...READING.echo, lead: 'x'.repeat(201) } })

    expect(parsed?.result).toMatchObject({ echo: null })
    expect(parsed?.notes).toEqual(['echo-lead'])
  })

  it('Given a lower-case offered ref, should resolve it', () => {
    expect(parse({ ...READING, echo: { ...READING.echo, ref: 'a2' } })?.result).toMatchObject({
      echo: { ref: 'A2' },
    })
  })

  it.each([
    ['two question marks', '¿Qué dijo? ¿Y tú?'],
    ['the Spanish opening mark missing', 'Qué te gustaría decir?'],
    ['no question mark', '¿Qué te gustaría decir.'],
  ])('Given %s, should set the question to null, never cut it', (_label, question) => {
    const parsed = parse({ ...READING, question })

    expect(parsed?.result).toMatchObject({ question: null })
    expect(parsed?.notes).toEqual(['question-marks'])
  })

  it('Given an English question, should not ask for the Spanish opening mark', () => {
    expect(parse(EN_READING, 'en', 'Sold the car in the end.')?.result).toMatchObject({
      question: 'What was the chapter?',
    })
  })

  it('Given a question over the limit, should drop it', () => {
    const parsed = parse({ ...READING, question: `¿${'a'.repeat(170)}?` })

    expect(parsed?.result).toMatchObject({ question: null })
    expect(parsed?.notes).toEqual(['question-length'])
  })

  it('Given care, should force the echo and the question to null', () => {
    const parsed = parse({ ...READING, care: true })

    expect(parsed?.result).toMatchObject({ care: true, echo: null, question: null })
    expect(parsed?.notes).toEqual([])
  })

  it('Given a null question on a heavy day, should keep it null with no note', () => {
    const parsed = parse({ ...READING, echo: null, question: null })

    expect(parsed?.result).toMatchObject({ question: null, echo: null })
    expect(parsed?.notes).toEqual([])
  })

  it('Given more paragraphs or words than the shape allows, should keep the reading and note the bounds', () => {
    const parsed = parse({ ...READING, echo: null, paragraphs: ['uno.', 'dos.', 'tres.', 'cuatro.'] })

    expect(parsed?.result).toMatchObject({ paragraphs: ['uno.', 'dos.', 'tres.', 'cuatro.'] })
    expect(parsed?.notes).toEqual(['bounds'])
  })

  it('Given a reading in English for a Spanish entry, should return null so the retry and the canned fallback take over', () => {
    expect(parse({ ...EN_READING, title: 'The call from Laura, without the Sunday lunch' })).toBeNull()
  })

  it('Given a Portuguese reading whose question alone is in English, should return null', () => {
    const reading = {
      care: false,
      title: 'O plantão e o aniversário da tia',
      paragraphs: ['Sua mãe ligou de novo por causa do aniversário da tia, e você explicou o plantão.'],
      echo: null,
      question: 'What was left unsaid before you hung up on her?',
    }

    expect(parse(reading, 'pt-br', 'Minha mãe ligou de novo.')).toBeNull()
    expect(parse({ ...reading, question: 'O que ficou sem dizer antes de você desligar?' }, 'pt-br', '')).not.toBeNull()
  })

  it('Given a Spanish app and an entry and reading in English, should keep the reading', () => {
    const entry = 'Sold the car in the end. A neighbour gave me £1,400 for it, as it is, and I took the bus.'

    expect(parse({ ...EN_READING, question: 'What did you read on the bus?' }, 'es', entry)?.result).toMatchObject({
      shape: 'reading',
      title: EN_READING.title,
    })
  })

  it('Given a Spanish reading for a pt-br entry with no words to tell its language, should return null', () => {
    expect(parse({ ...READING, question: '¿Qué te gustaría decir?' }, 'pt-br', '')).toBeNull()
  })

  it('Given the old title and body shape in the wrong language, should return null', () => {
    expect(parse({ title: 'The call', body: 'You and Laura talked about everything but the lunch, and then you hung up.' })).toBeNull()
  })

  it('Given English words they wrote, given back in a Spanish reading, should keep the reading', () => {
    const entry = 'Mi jefa me ha dicho "you are doing great, keep it up with the team" y no sé qué pensar.'
    const reading = {
      ...READING,
      echo: null,
      title: 'Lo que te ha dicho tu jefa',
      paragraphs: ['Tu jefa te ha dicho you are doing great, keep it up with the team, y no sabes qué pensar.'],
    }

    expect(parse(reading, 'es', entry)?.result).toMatchObject({ shape: 'reading', title: reading.title })
  })

  it('Given more than three strands, should keep the first three and note it', () => {
    const strands = ['la llamada', 'el domingo', 'la comida', 'una tregua', 'la guerra', 'al colgar']
    const parsed = parse({ ...READING, strands })

    expect(parsed?.result).toMatchObject({ shape: 'reading', strands: strands.slice(0, 3) })
    expect(parsed?.notes).toEqual(['strands'])
  })

  it('Given no strands, should keep the reading with none and no note', () => {
    const parsed = parse({ ...READING, strands: undefined })

    expect(parsed?.result).toMatchObject({ shape: 'reading', strands: [] })
    expect(parsed?.notes).toEqual([])
  })
})
