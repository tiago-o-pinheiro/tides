import type { SupportedLocale } from '@tides/translations'
import { readingWordCount } from './build-reading-prompt'
import { readingLanguageHolds } from './reading-language'

export const READING_TITLE_MAX_CHARS = 200
export const READING_PARAGRAPHS_SHAPE_MAX = 3
export const READING_PARAGRAPHS_HARD_MAX = 5
export const READING_PARAGRAPH_HARD_MAX_CHARS = 1500
export const READING_PARAGRAPH_WORDS_MAX = 150
export const READING_BODY_ONLY_MAX_CHARS = 4000
export const READING_LEAD_MAX_CHARS = 200
export const READING_QUESTION_MAX_CHARS = 160
export const READING_STRANDS_MAX = 3

export type ReadingEchoChoice = {
  ref: string
  lead: string
  after: number
}

export type ParsedReading = {
  shape: 'reading'
  care: boolean
  strands: string[]
  title: string
  paragraphs: string[]
  echo: ReadingEchoChoice | null
  question: string | null
}

export type ParsedBodyOnly = {
  shape: 'body'
  title: string
  body: string
}

export type ReadingParseNote =
  | 'bounds'
  | 'strands'
  | 'echo-ref'
  | 'echo-after'
  | 'echo-lead'
  | 'question-marks'
  | 'question-length'

export type ReadingParse = {
  result: ParsedReading | ParsedBodyOnly
  notes: ReadingParseNote[]
}

export type ParseReadingOptions = {
  offeredRefs: ReadonlySet<string>
  locale: SupportedLocale
  entry: string
  earlierWords: readonly string[]
}

const trimmedString = (value: unknown, max: number): string | null => {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  return trimmed.length > 0 && trimmed.length <= max ? trimmed : null
}

const readParagraphs = (value: unknown): string[] | null => {
  if (!Array.isArray(value)) return null
  const paragraphs = value
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim())
    .filter((item) => item.length > 0)
  if (paragraphs.length === 0 || paragraphs.length > READING_PARAGRAPHS_HARD_MAX) return null
  if (paragraphs.some((paragraph) => paragraph.length > READING_PARAGRAPH_HARD_MAX_CHARS)) return null
  return paragraphs
}

const readStrands = (value: unknown): string[] =>
  Array.isArray(value)
    ? value
        .filter((item): item is string => typeof item === 'string')
        .map((item) => item.trim())
        .filter((item) => item.length > 0)
    : []

type EchoRead = { echo: ReadingEchoChoice | null; note: ReadingParseNote | null }

const readEcho = (value: unknown, paragraphCount: number, offeredRefs: ReadonlySet<string>): EchoRead => {
  if (value === null || value === undefined || typeof value !== 'object' || Array.isArray(value)) {
    return { echo: null, note: null }
  }
  const obj = value as Record<string, unknown>
  const ref = typeof obj['ref'] === 'string' ? obj['ref'].trim().toUpperCase() : ''
  if (!offeredRefs.has(ref)) return { echo: null, note: 'echo-ref' }
  const after = obj['after']
  if (typeof after !== 'number' || !Number.isInteger(after) || after < 1 || after > paragraphCount) {
    return { echo: null, note: 'echo-after' }
  }
  const lead = trimmedString(obj['lead'], READING_LEAD_MAX_CHARS)
  if (lead === null) return { echo: null, note: 'echo-lead' }
  return { echo: { ref, lead, after }, note: null }
}

const countOf = (text: string, mark: string): number => text.split(mark).length - 1

type QuestionRead = { question: string | null; note: ReadingParseNote | null }

const readQuestion = (value: unknown, locale: SupportedLocale): QuestionRead => {
  if (typeof value !== 'string') return { question: null, note: null }
  const question = value.trim()
  if (question.length === 0) return { question: null, note: null }
  if (question.length > READING_QUESTION_MAX_CHARS) return { question: null, note: 'question-length' }
  const marksHold = countOf(question, '?') === 1 && (locale !== 'es' || countOf(question, '¿') === 1)
  return marksHold ? { question, note: null } : { question: null, note: 'question-marks' }
}

const bodyOnly = (obj: Record<string, unknown>, options: ParseReadingOptions): ReadingParse | null => {
  const title = trimmedString(obj['title'], READING_TITLE_MAX_CHARS)
  const body = trimmedString(obj['body'], READING_BODY_ONLY_MAX_CHARS)
  if (title === null || body === null) return null
  if (!readingLanguageHolds([title, body], options)) return null
  return { result: { shape: 'body', title, body }, notes: [] }
}

export const parseReadingJson = (text: string, options: ParseReadingOptions): ReadingParse | null => {
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    return null
  }
  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) return null
  const obj = parsed as Record<string, unknown>

  if (!('paragraphs' in obj) && 'body' in obj) return bodyOnly(obj, options)

  const title = trimmedString(obj['title'], READING_TITLE_MAX_CHARS)
  const paragraphs = readParagraphs(obj['paragraphs'])
  if (title === null || paragraphs === null) return null

  const notes: ReadingParseNote[] = []
  const totalWords = paragraphs.reduce((sum, paragraph) => sum + readingWordCount(paragraph), 0)
  if (paragraphs.length > READING_PARAGRAPHS_SHAPE_MAX || totalWords > READING_PARAGRAPH_WORDS_MAX) {
    notes.push('bounds')
  }

  const strands = readStrands(obj['strands'])
  if (strands.length > READING_STRANDS_MAX) notes.push('strands')

  const care = obj['care'] === true
  const echoRead = care ? { echo: null, note: null } : readEcho(obj['echo'], paragraphs.length, options.offeredRefs)
  const questionRead = care ? { question: null, note: null } : readQuestion(obj['question'], options.locale)
  if (echoRead.note) notes.push(echoRead.note)
  if (questionRead.note) notes.push(questionRead.note)

  const body = echoRead.echo === null ? paragraphs : [...paragraphs, echoRead.echo.lead]
  const shown = [title, body.join('\n\n'), questionRead.question].filter((part): part is string => part !== null)
  if (!readingLanguageHolds(shown, options)) return null

  return {
    result: {
      shape: 'reading',
      care,
      strands: strands.slice(0, READING_STRANDS_MAX),
      title,
      paragraphs,
      echo: echoRead.echo,
      question: questionRead.question,
    },
    notes,
  }
}
