import type { FastifyBaseLogger } from 'fastify'
import type { SupportedLocale } from '@tides/translations'
import { readingWhenWords } from '../../../services/ai/reading/reading-when-words'
import { loadLiveLabelRefs } from './_reading-labels'
import {
  loadPriorReadings,
  loadReadingHistory,
  priorReadingRecordOf,
  readingCandidateOf,
  themesOf,
  type ReadingHistoryRow,
} from './_reading-history'
import {
  selectEarlierPassages,
  type ReadingCandidate,
  type ReadingLabelRef,
  type SelectedPassage,
} from './_reading-passages'

const DAY_MS = 86_400_000

const dayNumber = (localDayKey: string): number => Math.floor(Date.parse(`${localDayKey}T00:00:00.000Z`) / DAY_MS)

export const daysBetweenKeys = (later: string, earlier: string): number =>
  Math.max(1, dayNumber(later) - dayNumber(earlier))

export const weekdayOfKey = (localDayKey: string): number => new Date(`${localDayKey}T00:00:00.000Z`).getUTCDay()

export const localDayKeyInZone = (instant: Date, zone: string | undefined): string => {
  if (zone) {
    try {
      return new Intl.DateTimeFormat('en-CA', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(instant)
    } catch {
      return instant.toISOString().slice(0, 10)
    }
  }
  return instant.toISOString().slice(0, 10)
}

export const keptWhenWordsOf = (keptKey: string, todayKey: string, locale: SupportedLocale): string =>
  readingWhenWords(Math.max(0, dayNumber(todayKey) - dayNumber(keptKey)), weekdayOfKey(keptKey), locale)

export const whenWordsOf = (earlierKey: string, todayKey: string, locale: SupportedLocale): string =>
  readingWhenWords(daysBetweenKeys(todayKey, earlierKey), weekdayOfKey(earlierKey), locale)

export const candidatesWithLabels = async (
  userId: string,
  rows: readonly ReadingHistoryRow[],
  log: FastifyBaseLogger | undefined,
): Promise<ReadingCandidate[]> => {
  const labels = await loadLiveLabelRefs(
    userId,
    rows.map((row) => ({ id: row.id, reflection: row.reflection, themes: themesOf(row) })),
    log,
  )
  return rows.map((row) => readingCandidateOf(row, labels.get(row.id) ?? []))
}

export type EarlierPassagesInput = {
  userId: string
  entry: { id: string; capturedAt: Date; localDayKey: string | null }
  keywords: readonly string[]
  labels: readonly ReadingLabelRef[]
  purpose?: 'echo' | 'evidence'
  now: Date
  log?: FastifyBaseLogger | undefined
}

export const loadEarlierPassages = async (input: EarlierPassagesInput): Promise<SelectedPassage[]> => {
  const { userId, entry, log } = input
  const [history, priorReadings] = await Promise.all([
    loadReadingHistory(userId, entry.capturedAt, entry.id, log),
    loadPriorReadings(userId, input.now, entry.id, log),
  ])
  if (priorReadings === null) return []
  return selectEarlierPassages({
    today: { ...entry, keywords: input.keywords, labels: input.labels },
    candidates: await candidatesWithLabels(userId, history, log),
    priorReadings: priorReadings.map(priorReadingRecordOf),
    purpose: input.purpose ?? 'echo',
    now: input.now,
  })
}
