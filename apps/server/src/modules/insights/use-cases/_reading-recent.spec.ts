import { describe, expect, it } from 'vitest'
import type { PriorReadingRow } from './_reading-history'
import { openingOf, recentMindsetTitlesFrom, recentReadingsFrom } from './_reading-recent'

const row = (overrides: Partial<PriorReadingRow> = {}): PriorReadingRow => ({
  moodEntryId: 'entry',
  createdAt: new Date('2026-10-20T19:00:00.000Z'),
  source: 'ai',
  title: 'Un título',
  body: 'La primera frase del cuerpo. La segunda.',
  contextJson: {},
  readingJson: null,
  ...overrides,
})

describe('[openingOf]', () => {
  it('Given a body, should keep its first sentence up to a colon', () => {
    expect(openingOf('Hoy algo: más cosas. Otra frase.')).toBe('Hoy algo')
  })

  it('Given a long first sentence, should keep twelve words and mark the cut', () => {
    expect(openingOf('uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce.')).toBe(
      'uno dos tres cuatro cinco seis siete ocho nueve diez once doce…',
    )
  })
})

describe('[recentReadingsFrom]', () => {
  it('Given old rows with no stored reading, should send title and opening and no asked field', () => {
    expect(recentReadingsFrom([row()])).toEqual([{ title: 'Un título', began: 'La primera frase del cuerpo.' }])
  })

  it('Given rows with a stored reading, should open from its first paragraph and send what it asked', () => {
    const readingJson = { version: 1, paragraphs: ['Un párrafo nuevo.'], echo: null, question: null, care: false }
    expect(recentReadingsFrom([row({ readingJson })])).toEqual([
      { title: 'Un título', began: 'Un párrafo nuevo.', asked: null },
    ])
  })

  it('Given canned rows, mindset rows and more than six readings, should keep the six newest AI readings', () => {
    const rows = [
      row({ source: 'canned', title: 'canned' }),
      row({ contextJson: { kind: 'mindset' }, title: 'mindset' }),
      ...Array.from({ length: 7 }, (_, index) => row({ title: `r${index}` })),
    ]
    expect(recentReadingsFrom(rows).map((reading) => reading.title)).toEqual(['r0', 'r1', 'r2', 'r3', 'r4', 'r5'])
  })
})

describe('[recentMindsetTitlesFrom]', () => {
  it('Given mixed rows, should keep the AI mindset titles only', () => {
    expect(
      recentMindsetTitlesFrom([
        row({ contextJson: { kind: 'mindset' }, title: 'Casi medianoche' }),
        row({ contextJson: { kind: 'mindset' }, source: 'canned', title: 'canned' }),
        row({ title: 'Una lectura' }),
      ]),
    ).toEqual(['Casi medianoche'])
  })
})
