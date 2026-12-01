import { describe, expect, it, vi } from 'vitest'
import type { FastifyBaseLogger } from 'fastify'
import { findBorrowedKeywords, screenBorrowedKeywords } from './screen-borrowed-keywords'

// The 2026-08-21 sweep entry, in all three locales: a bookshelf sanded and
// repainted, a barking dog, a record. Nothing in it is about work or sadness.
const ENTRY: Record<string, string> = {
  en: "steady Spent the afternoon sanding down the old bookshelf in the hallway and repainting it. It took much longer than I thought it would. The neighbour's dog barked at the sander the entire time. I put a record on and kept going until it was finished.",
  es: 'sereno He pasado la tarde lijando la estantería vieja del pasillo y pintándola otra vez. Ha tardado mucho más de lo que pensaba. El perro del vecino ha ladrado a la lijadora todo el rato. He puesto un disco y he seguido hasta acabarla.',
  'pt-br':
    'tranquilo Passei a tarde lixando a estante velha do corredor e pintando de novo. Demorou muito mais do que eu imaginava. O cachorro do vizinho latiu para a lixadeira o tempo todo. Coloquei um disco e fui até terminar.',
}

// The thread the same prompt injected, in the reader's own language.
const INJECTED: Record<string, string[]> = {
  en: ['losing my job', 'flat'],
  es: ['que me han echado del trabajo', 'tristeza'],
  'pt-br': ['a demissão', 'tristeza'],
}

describe('[findBorrowedKeywords] the sweep contamination', () => {
  it('Given the es extraction, should drop trabajo and tristeza and keep the entry keywords', () => {
    const screened = findBorrowedKeywords({
      keywords: ['lijado', 'pintura', 'perro', 'trabajo', 'tristeza'],
      entryText: ENTRY['es']!,
      injectedPhrases: INJECTED['es']!,
    })

    expect(screened.borrowed).toEqual(['trabajo', 'tristeza'])
    expect(screened.kept).toEqual(['lijado', 'pintura', 'perro'])
  })

  it('Given the pt-br extraction, should drop demissão and keep the entry keywords', () => {
    const screened = findBorrowedKeywords({
      keywords: ['estante', 'pintura', 'demissão'],
      entryText: ENTRY['pt-br']!,
      injectedPhrases: INJECTED['pt-br']!,
    })

    expect(screened.borrowed).toEqual(['demissão'])
    expect(screened.kept).toEqual(['estante', 'pintura'])
  })

  it('Given a borrowed word behind an article, should not let the article ground it', () => {
    const screened = findBorrowedKeywords({
      keywords: ['el trabajo'],
      entryText: ENTRY['es']!,
      injectedPhrases: INJECTED['es']!,
    })

    expect(screened.borrowed).toEqual(['el trabajo'])
  })

  it('Given a borrowed word inflected away from the label, should still drop it', () => {
    const screened = findBorrowedKeywords({
      keywords: ['tristesa'],
      entryText: ENTRY['es']!,
      injectedPhrases: INJECTED['es']!,
    })

    expect(screened.borrowed).toEqual(['tristesa'])
  })
})

describe('[findBorrowedKeywords] keywords the entry earns', () => {
  it.each([
    ['en', ['bookshelf', 'sanding', 'repainting', "neighbour's dog", 'record']],
    ['es', ['lijado', 'pintura', 'perro', 'disco']],
    ['pt-br', ['estante', 'lixadeira', 'pintura', 'cachorro', 'disco']],
  ])('Given the %s extraction, should keep every keyword', (locale, keywords) => {
    const screened = findBorrowedKeywords({
      keywords,
      entryText: ENTRY[locale]!,
      injectedPhrases: INJECTED[locale]!,
    })

    expect(screened.borrowed).toEqual([])
  })

  it.each(['es',  'pt-br'])(
    'Given %s English keywords, should keep them all — the entry is not the test',
    (locale) => {
      const screened = findBorrowedKeywords({
        keywords: ['bookshelf', 'sanding', 'repainting', 'record'],
        entryText: ENTRY[locale]!,
        injectedPhrases: INJECTED[locale]!,
      })

      expect(screened.borrowed).toEqual([])
    },
  )

  it('Given a thread word the entry does say today, should keep it', () => {
    const screened = findBorrowedKeywords({
      keywords: ['trabajo'],
      entryText: 'inquieto Hoy volví al trabajo después de tres semanas y no dije nada a nadie.',
      injectedPhrases: INJECTED['es']!,
    })

    expect(screened.borrowed).toEqual([])
  })

  it('Given a thread word the entry says in another inflection, should keep it', () => {
    const screened = findBorrowedKeywords({
      keywords: ['trabajo'],
      entryText: 'inquieto Estuve trabajando hasta muy tarde otra vez.',
      injectedPhrases: INJECTED['es']!,
    })

    expect(screened.borrowed).toEqual([])
  })

  it('Given no injected thread, should keep everything', () => {
    const screened = findBorrowedKeywords({
      keywords: ['trabajo', 'tristeza'],
      entryText: ENTRY['es']!,
      injectedPhrases: [],
    })

    expect(screened.borrowed).toEqual([])
    expect(screened.kept).toEqual(['trabajo', 'tristeza'])
  })

  it('Given a keyword with no content words at all, should keep it rather than judge it', () => {
    const screened = findBorrowedKeywords({
      keywords: ['de la'],
      entryText: ENTRY['es']!,
      injectedPhrases: INJECTED['es']!,
    })

    expect(screened.kept).toEqual(['de la'])
  })
})

const fakeLog = () =>
  ({ warn: vi.fn(), info: vi.fn(), error: vi.fn() }) as unknown as FastifyBaseLogger

describe('[screenBorrowedKeywords]', () => {
  it('Given a borrowed keyword, should return only the kept ones and warn once per drop', () => {
    const log = fakeLog()

    const kept = screenBorrowedKeywords({
      keywords: ['lijado', 'trabajo', 'tristeza'],
      entryText: ENTRY['es']!,
      injectedPhrases: INJECTED['es']!,
      moodEntryId: 'entry-1',
      log,
    })

    expect(kept).toEqual(['lijado'])
    expect(log.warn).toHaveBeenCalledTimes(1)
    expect(log.warn).toHaveBeenCalledWith(
      {
        event: 'ai.memory.borrowed_keyword',
        moodEntryId: 'entry-1',
        droppedCount: 2,
      },
      'Memory keywords came from the injected context, not the entry; dropped before persisting',
    )
  })

  it('Given a clean extraction, should warn nothing', () => {
    const log = fakeLog()

    screenBorrowedKeywords({
      keywords: ['bookshelf', 'record'],
      entryText: ENTRY['en']!,
      injectedPhrases: INJECTED['en']!,
      moodEntryId: 'entry-1',
      log,
    })

    expect(log.warn).not.toHaveBeenCalled()
  })

  it('Given no logger, should still return the kept keywords', () => {
    expect(
      screenBorrowedKeywords({
        keywords: ['lijado', 'trabajo'],
        entryText: ENTRY['es']!,
        injectedPhrases: INJECTED['es']!,
        moodEntryId: 'entry-1',
      }),
    ).toEqual(['lijado'])
  })
})
