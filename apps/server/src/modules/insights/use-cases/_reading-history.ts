import type { FastifyBaseLogger } from 'fastify'
import type { Prisma } from '@prisma/client'
import { readStoredReading } from '../../../services/ai/reading/compose-reading-body'
import { MoodEntryRepository } from '../../mood-entry/repositories/mood-entry.repository'
import { InsightItemRepository } from '../repositories/insight-item.repository'
import { PATTERN_WINDOW_DAYS, type DailyHistoryRow } from './_daily-context'
import type { PriorReadingRecord, ReadingCandidate, ReadingLabelRef } from './_reading-passages'

const DAY_MS = 86_400_000
const HISTORY_TAKE = 70
const PRIOR_READINGS_TAKE = 60
export const PRIOR_READINGS_DAYS = 30

export type ReadingHistoryRow = DailyHistoryRow & {
  id: string
  safetyFlag: boolean
  memoryFact: { keywords: unknown; openThread: unknown; themes: unknown } | null
}

export type PriorReadingRow = {
  moodEntryId: string | null
  createdAt: Date
  source: string
  title: string
  body: string
  contextJson: Prisma.JsonValue
  readingJson: Prisma.JsonValue | null
}

export const loadReadingHistory = async (
  userId: string,
  before: Date,
  excludeMoodEntryId: string,
  log?: FastifyBaseLogger | undefined,
): Promise<ReadingHistoryRow[]> => {
  try {
    const since = new Date(before.getTime() - PATTERN_WINDOW_DAYS * DAY_MS)
    const rows = await new MoodEntryRepository().getMany({
      where: { userId, id: { not: excludeMoodEntryId }, capturedAt: { gte: since, lt: before } },
      orderBy: { capturedAt: 'desc' },
      take: HISTORY_TAKE,
      select: {
        id: true,
        capturedAt: true,
        localDayKey: true,
        descriptor: true,
        moodSlot: true,
        intensity: true,
        reflection: true,
        safetyFlag: true,
        weatherSnapshot: {
          select: {
            temperatureC: true,
            weatherCode: true,
            pressureHpa: true,
            sunsetAt: true,
            isReplayFetched: true,
          },
        },
        memoryFact: { select: { keywords: true, openThread: true, themes: true } },
      },
    })
    return rows as unknown as ReadingHistoryRow[]
  } catch (err) {
    log?.warn({ err }, '[ai:dispatch] reading history read failed')
    return []
  }
}

export const loadPriorReadings = async (
  userId: string,
  now: Date,
  excludeMoodEntryId: string,
  log?: FastifyBaseLogger | undefined,
): Promise<PriorReadingRow[] | null> => {
  try {
    const rows = await new InsightItemRepository().getMany({
      where: {
        userId,
        cadence: 'daily',
        moodEntryId: { not: null },
        createdAt: { gte: new Date(now.getTime() - PRIOR_READINGS_DAYS * DAY_MS) },
      },
      orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
      take: PRIOR_READINGS_TAKE,
      select: {
        moodEntryId: true,
        createdAt: true,
        source: true,
        title: true,
        body: true,
        contextJson: true,
        readingJson: true,
      },
    })
    return (rows as unknown as PriorReadingRow[]).filter((row) => row.moodEntryId !== excludeMoodEntryId)
  } catch (err) {
    log?.warn({ err }, '[ai:dispatch] prior readings read failed')
    return null
  }
}

const readStringArray = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []

const readThread = (value: unknown): ReadingCandidate['openThread'] => {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return null
  const { label, feeling } = value as { label?: unknown; feeling?: unknown }
  return typeof label === 'string' && typeof feeling === 'string' ? { label, feeling } : null
}

export const themesOf = (row: ReadingHistoryRow): string[] => readStringArray(row.memoryFact?.themes)

export const readingCandidateOf = (
  row: ReadingHistoryRow,
  labels: readonly ReadingLabelRef[] = [],
): ReadingCandidate => ({
  id: row.id,
  capturedAt: row.capturedAt,
  localDayKey: row.localDayKey,
  reflection: row.reflection,
  safetyFlag: row.safetyFlag,
  keywords: readStringArray(row.memoryFact?.keywords),
  openThread: readThread(row.memoryFact?.openThread),
  labels,
})

export const priorReadingRecordOf = (row: PriorReadingRow): PriorReadingRecord => {
  const echo = readStoredReading(row.readingJson)?.echo ?? null
  return {
    moodEntryId: row.moodEntryId,
    createdAt: row.createdAt,
    echoSourceId: echo?.moodEntryId ?? null,
    echoText: echo?.text ?? null,
  }
}

export const isMindsetRow = (row: Pick<PriorReadingRow, 'contextJson'>): boolean =>
  row.contextJson !== null &&
  typeof row.contextJson === 'object' &&
  !Array.isArray(row.contextJson) &&
  (row.contextJson as { kind?: unknown }).kind === 'mindset'
