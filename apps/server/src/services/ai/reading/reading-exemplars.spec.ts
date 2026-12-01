import { describe, expect, it } from 'vitest'
import { buildDailyReadingPrompt, readingSizeOf, readingWordCount } from './build-reading-prompt'
import { parseReadingJson } from './parse-reading-json'
import { readingExemplarData, readingExemplarsFor } from './reading-exemplars'

const LOCALES = ['es', 'pt-br', 'en'] as const

const READING_WORD_BANDS = { short: [1, 35], medium: [25, 80], long: [60, 100] } as const

const promptOf = (locale: (typeof LOCALES)[number], index: number): string => {
  const exemplar = readingExemplarData(locale)[index]!
  return buildDailyReadingPrompt({
    locale,
    descriptor: exemplar.descriptor,
    intensity: exemplar.intensity,
    reflection: exemplar.entry,
    weather: null,
    moonPhase: null,
    moment: exemplar.moment,
    earlier: exemplar.earlier ? [exemplar.earlier] : [],
    recentReadings: [],
  })
}

describe('[reading exemplars]', () => {
  it.each(LOCALES)('Given %s, should carry four exemplars', (locale) => {
    expect(readingExemplarData(locale)).toHaveLength(4)
  })

  it.each(LOCALES)('Given %s, should render each input exactly as the real user message does', (locale) => {
    readingExemplarData(locale).forEach((_, index) => {
      const realMessage = promptOf(locale, index)
      const inputBlock = readingExemplarsFor(locale).split('\n\nInput:\n')[index]!.replace(/^Input:\n/u, '').split('\nReading: ')[0]!
      expect(realMessage.startsWith(inputBlock)).toBe(true)
    })
  })

  it.each(LOCALES)('Given %s, should declare the size the entry really has', (locale) => {
    for (const exemplar of readingExemplarData(locale)) expect(exemplar.size).toBe(readingSizeOf(exemplar.entry))
  })

  it.each(LOCALES)('Given %s, should be readings the parser accepts, inside the word bands', (locale) => {
    for (const exemplar of readingExemplarData(locale)) {
      const earlierSentences = exemplar.earlier?.sentences ?? []
      const parsed = parseReadingJson(exemplar.reading, {
        offeredRefs: new Set(earlierSentences.map((_, index) => `A${index + 1}`)),
        locale,
        entry: exemplar.entry,
        earlierWords: earlierSentences,
      })
      expect(parsed?.result.shape).toBe('reading')
      expect(parsed?.notes).toEqual([])
      const paragraphs = (JSON.parse(exemplar.reading) as { paragraphs: string[] }).paragraphs
      const [min, max] = READING_WORD_BANDS[exemplar.size]
      const words = readingWordCount(paragraphs.join(' '))
      expect(words).toBeGreaterThanOrEqual(min)
      expect(words).toBeLessThanOrEqual(max)
    }
  })

  it.each(LOCALES)('Given %s, should show the earlier passage only where an echo is filled', (locale) => {
    for (const exemplar of readingExemplarData(locale)) {
      const echo = (JSON.parse(exemplar.reading) as { echo: unknown }).echo
      expect(echo !== null).toBe(exemplar.earlier !== undefined)
    }
  })
})
