import type { FastifyBaseLogger } from 'fastify'
import type { SupportedLocale } from '@tides/translations'
import type { Models } from '@tides/models'
import { logRegisterViolations } from '../../../services/ai/scan-register-violations'
import type { RecentReading } from '../../../services/ai/reading/build-reading-prompt'
import type { ReadingParseNote } from '../../../services/ai/reading/parse-reading-json'
import { RECENT_READINGS_MAX, openingOf } from './_reading-recent'

const NGRAM = 4
export const REPETITION_START_WORDS = 3
export const REPETITION_THRESHOLD = 3

const words = (text: string): string[] =>
  text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/u)
    .filter((word) => word.length > 0)

const ngrams = (text: string): Set<string> => {
  const list = words(text)
  const grams = new Set<string>()
  for (let i = 0; i + NGRAM <= list.length; i += 1) grams.add(list.slice(i, i + NGRAM).join(' '))
  return grams
}

export const borrowsUnechoedPassage = (
  reading: Pick<Models.InsightReading, 'paragraphs' | 'echo'>,
  offeredSentences: readonly string[],
): boolean => {
  if (reading.echo !== null || offeredSentences.length === 0) return false
  const prose = ngrams(reading.paragraphs.join(' '))
  return offeredSentences.some((sentence) => [...ngrams(sentence)].some((gram) => prose.has(gram)))
}

const startOf = (text: string): string => words(text).slice(0, REPETITION_START_WORDS).join(' ')

const repeats = (today: string, earlier: readonly string[]): number => {
  const key = startOf(today)
  if (words(key).length < REPETITION_START_WORDS) return 0
  return 1 + earlier.filter((text) => startOf(text) === key).length
}

export const repeatedReadingStarts = (
  today: Pick<Models.InsightReading, 'paragraphs' | 'question'>,
  recent: readonly RecentReading[],
): Array<'opening' | 'question'> => {
  const window = recent.slice(0, RECENT_READINGS_MAX - 1)
  const fields: Array<'opening' | 'question'> = []
  if (repeats(openingOf(today.paragraphs[0] ?? ''), window.map((r) => r.began)) >= REPETITION_THRESHOLD) {
    fields.push('opening')
  }
  const questions = window.flatMap((r) => (typeof r.asked === 'string' ? [r.asked] : []))
  if (today.question !== null && repeats(today.question, questions) >= REPETITION_THRESHOLD) {
    fields.push('question')
  }
  return fields
}

export type ReadingTelemetryInput = {
  moodEntryId: string
  locale: SupportedLocale
  title: string
  reading: Models.InsightReading
  notes: readonly ReadingParseNote[]
  offeredSentences: readonly string[]
  recent: readonly RecentReading[]
  log?: FastifyBaseLogger | undefined
}

export const logReadingTelemetry = (input: ReadingTelemetryInput): void => {
  const { moodEntryId, reading, log } = input
  try {
    for (const note of input.notes) {
      log?.warn({ event: 'ai.reading.repaired', moodEntryId, note }, 'Reading part dropped or out of bounds; the reading ships')
    }
    const prose = [...reading.paragraphs, reading.echo?.lead ?? null, reading.question]
      .filter((part): part is string => part !== null)
      .join('\n\n')
    logRegisterViolations({ surface: 'daily', locale: input.locale, moodEntryId, title: input.title, body: prose, log })
    if (borrowsUnechoedPassage(reading, input.offeredSentences)) {
      log?.warn(
        { event: 'ai.reading.unechoed_passage', moodEntryId },
        'Reading reused an offered passage without an echo; the reading ships unchanged',
      )
    }
    for (const field of repeatedReadingStarts(reading, input.recent)) {
      log?.info({ event: 'ai.reading.repetition', moodEntryId, field }, 'Reading start repeats recent readings')
    }
  } catch (err) {
    log?.warn({ err }, '[ai:dispatch] reading telemetry failed')
  }
}
