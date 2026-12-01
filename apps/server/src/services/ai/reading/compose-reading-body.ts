import type { Models } from '@tides/models'
import type { SupportedLocale } from '@tides/translations'

const QUOTE_MARKS: Record<SupportedLocale, readonly [string, string]> = {
  es: ['«', '»'],
  'pt-br': ['“', '”'],
  en: ['“', '”'],
}

const PARAGRAPH_BREAK = '\n\n'
const REPEATED_RUN_WORDS = 4
const DIACRITICS_RE = /\p{M}/gu
const NON_WORD_RE = /[^\p{L}\p{N}]+/u

const foldedWords = (text: string): string[] =>
  text
    .normalize('NFD')
    .replace(DIACRITICS_RE, '')
    .toLowerCase()
    .split(NON_WORD_RE)
    .filter((word) => word.length > 0)

const wordRunsOf = (words: readonly string[], runLength: number): Set<string> => {
  const runs = new Set<string>()
  for (let start = 0; start + runLength <= words.length; start += 1) {
    runs.add(words.slice(start, start + runLength).join(' '))
  }
  return runs
}

export const leadRepeatsQuote = (lead: string, quote: string): boolean => {
  const quoteWords = foldedWords(quote)
  const runLength = Math.min(REPEATED_RUN_WORDS, quoteWords.length)
  if (runLength === 0) return false
  const quoteRuns = wordRunsOf(quoteWords, runLength)
  return [...wordRunsOf(foldedWords(lead), runLength)].some((run) => quoteRuns.has(run))
}

const leadOfWhenWords = (whenWords: string): string =>
  `${whenWords.charAt(0).toUpperCase()}${whenWords.slice(1)}:`

export const withEchoLeadGuarded = (reading: Models.InsightReading, whenWords: string): Models.InsightReading => {
  const { echo } = reading
  if (echo === null || !leadRepeatsQuote(echo.lead, echo.text)) return reading
  return { ...reading, echo: { ...echo, lead: leadOfWhenWords(whenWords) } }
}

const present = (part: string | null | undefined): part is string =>
  typeof part === 'string' && part.length > 0

export const composeReadingBody = (reading: Models.InsightReading, locale: SupportedLocale): string => {
  const { paragraphs, echo, question } = reading
  if (echo === null) return [...paragraphs, question].filter(present).join(PARAGRAPH_BREAK)

  const after = Math.min(Math.max(1, echo.after), paragraphs.length)
  const [open, close] = QUOTE_MARKS[locale]
  const leading = paragraphs.slice(0, after)
  const quoted = `${echo.lead} ${open}${echo.text}${close}`
  return [...leading, quoted, ...paragraphs.slice(after), question].filter(present).join(PARAGRAPH_BREAK)
}

export const withoutEcho = (reading: Models.InsightReading): Models.InsightReading => ({
  ...reading,
  echo: null,
})

const readEcho = (value: unknown): Models.InsightReadingEcho | null | undefined => {
  if (value === null) return null
  if (typeof value !== 'object' || Array.isArray(value)) return undefined
  const obj = value as Record<string, unknown>
  const { text, moodEntryId, localDayKey, lead, after } = obj
  if (
    typeof text !== 'string' ||
    typeof moodEntryId !== 'string' ||
    typeof localDayKey !== 'string' ||
    typeof lead !== 'string' ||
    typeof after !== 'number' ||
    !Number.isInteger(after) ||
    after < 1
  ) {
    return undefined
  }
  return { text, moodEntryId, localDayKey, lead, after }
}

export const readStoredReading = (raw: unknown): Models.InsightReading | null => {
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) return null
  const obj = raw as Record<string, unknown>
  const { version, paragraphs, question, care } = obj
  if (typeof version !== 'number' || !Number.isInteger(version) || version < 1) return null
  if (!Array.isArray(paragraphs) || !paragraphs.every((p): p is string => typeof p === 'string')) return null
  if (paragraphs.length === 0) return null
  if (question !== null && typeof question !== 'string') return null
  if (typeof care !== 'boolean') return null
  const echo = readEcho(obj['echo'])
  if (echo === undefined) return null
  return { version, paragraphs, echo, question, care }
}
