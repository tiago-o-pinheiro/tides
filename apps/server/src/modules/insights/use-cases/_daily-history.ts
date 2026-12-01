import type { FastifyBaseLogger } from 'fastify'
import { MoodEntryRepository } from '../../mood-entry/repositories/mood-entry.repository'
import { PATTERN_WINDOW_DAYS, type DailyHistoryRow } from './_daily-context'

const DAY_MS = 86_400_000
const HISTORY_TAKE = 70

// One indexed read per dispatch ([userId, capturedAt desc]), feeding both the
// "Since their last entry" and the "Their own recent pattern" lines. A failed
// read costs the composer those two lines and nothing else.
export const loadDailyHistory = async (
  userId: string,
  before: Date,
  excludeMoodEntryId: string,
  log?: FastifyBaseLogger | undefined,
): Promise<DailyHistoryRow[]> => {
  try {
    const since = new Date(before.getTime() - PATTERN_WINDOW_DAYS * DAY_MS)
    const rows = await new MoodEntryRepository().getMany({
      where: {
        userId,
        id: { not: excludeMoodEntryId },
        capturedAt: { gte: since, lt: before },
      },
      orderBy: { capturedAt: 'desc' },
      take: HISTORY_TAKE,
      select: {
        capturedAt: true,
        localDayKey: true,
        descriptor: true,
        moodSlot: true,
        intensity: true,
        reflection: true,
        weatherSnapshot: {
          select: {
            temperatureC: true,
            weatherCode: true,
            pressureHpa: true,
            sunsetAt: true,
            isReplayFetched: true,
          },
        },
        memoryFact: { select: { keywords: true } },
      },
    })
    return rows as unknown as DailyHistoryRow[]
  } catch (err) {
    log?.warn({ err }, '[ai:dispatch] daily history read failed')
    return []
  }
}
