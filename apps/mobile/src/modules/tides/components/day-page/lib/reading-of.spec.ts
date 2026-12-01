import { describe, expect, it } from 'vitest'
import { type Models } from '@tides/models'
import { readingOf } from './reading-of'

const insight = (title: string, body: string): Models.InsightItem =>
  ({ id: 'i1', title, body, source: 'ai', cadence: 'daily' }) as Models.InsightItem

describe('[readingOf]', () => {
  it('Given a structured echo, should preserve its text, lead, date and placement for written days', () => {
    const echo = { text: 'Antes callaba.', moodEntryId: 'e0', localDayKey: '2026-10-01', lead: 'Antes escribiste.', after: 1 }
    const item = {
      ...insight('La reunión', 'Hablas de la reunión.'),
      reading: { version: 1, paragraphs: ['Hablas de la reunión.'], echo, question: null, care: false },
    } as Models.InsightItem
    expect(readingOf(item, true)?.echo).toEqual(echo)
    expect(readingOf(item, false)?.echo).toBeUndefined()
  })
  it('Given no insight, should hold no reading', () => {
    expect(readingOf(null, true)).toBeNull()
  })

  it('Given a reading that closes on a question, should lift the question out of the paragraphs', () => {
    const reading = readingOf(
      insight('La reunión que no termina', 'Hablas de la reunión.\n\nY de Marta.\n\n¿Qué dirías si el turno fuera tuyo?'),
      true,
    )
    expect(reading).toEqual({
      title: 'La reunión que no termina',
      paragraphs: ['Hablas de la reunión.', 'Y de Marta.'],
      question: '¿Qué dirías si el turno fuera tuyo?',
    })
  })

  it('Given a mood-only day, should never hold a question, because there is nothing to answer', () => {
    const reading = readingOf(insight('Un día sin más', 'Hoy no hay palabras.\n\n¿Y mañana?'), false)
    expect(reading?.question).toBeNull()
    expect(reading?.paragraphs).toEqual(['Hoy no hay palabras.', '¿Y mañana?'])
  })

  it('Given a single paragraph, should keep it as the reading even if it asks', () => {
    expect(readingOf(insight('Lo has sentido bastante.', '¿Queda anotada?'), true)?.question).toBeNull()
  })

  it('Given the canned fallback, should give the page its title', () => {
    expect(readingOf(insight('Lo has sentido bastante.', 'Queda anotada.'), true)?.title).toBe(
      'Lo has sentido bastante.',
    )
  })

  it('Given a reading without a title, should leave the page untitled rather than print a dash', () => {
    expect(readingOf(insight('', 'Una sola línea'), true)?.title).toBeNull()
  })

  it('Given the structured reading on the wire, should take its paragraphs and question over the body', () => {
    const item = {
      ...insight('La reunión que no termina', 'Hablas de la reunión.\n\n¿Qué dirías?'),
      reading: {
        version: 1,
        paragraphs: ['Hablas de la reunión.', 'Y de Marta, otra vez.'],
        echo: null,
        question: '¿Qué dirías si el turno fuera tuyo?',
        care: false,
      },
    } as Models.InsightItem
    expect(readingOf(item, true)).toEqual({
      title: 'La reunión que no termina',
      paragraphs: ['Hablas de la reunión.', 'Y de Marta, otra vez.'],
      question: '¿Qué dirías si el turno fuera tuyo?',
    })
  })

  it('Given a structured reading on a mood-only day, should hold no question', () => {
    const item = {
      ...insight('Un día sin más', 'Hoy no hay palabras.'),
      reading: { version: 1, paragraphs: ['Hoy no hay palabras.'], echo: null, question: '¿Y mañana?', care: false },
    } as Models.InsightItem
    expect(readingOf(item, false)?.question).toBeNull()
  })

  it('Given a structured reading with no paragraphs, should fall back to the body', () => {
    const item = {
      ...insight('Un día sin más', 'Hoy no hay palabras.'),
      reading: { version: 1, paragraphs: ['  '], echo: null, question: null, care: false },
    } as Models.InsightItem
    expect(readingOf(item, true)?.paragraphs).toEqual(['Hoy no hay palabras.'])
  })
})
