import type { FastifyBaseLogger } from 'fastify'
import { ensureWeeklySkyImage } from '../../modules/weekly-sky-image/use-cases/ensure-weekly-sky-image.use-case'
import { claimIntervalTick, holdIntervalLock } from '../interval-lock/interval-lock'

const SWEEP_INTERVAL_MS = 30 * 60 * 1000
const LOCK_TTL_MS = 20 * 60 * 1000
const LOCK_ID = 'weekly-sky-image-lock'
const MS_PER_DAY = 24 * 60 * 60 * 1000
const NEXT_WEEK_LEAD_MS = 3 * MS_PER_DAY - 12 * 60 * 60 * 1000

const mondayKeyOf = (instant: Date): string => {
  const day = new Date(
    Date.UTC(instant.getUTCFullYear(), instant.getUTCMonth(), instant.getUTCDate()),
  )
  const sinceMonday = (day.getUTCDay() + 6) % 7
  return new Date(day.getTime() - sinceMonday * MS_PER_DAY).toISOString().slice(0, 10)
}

export const weeklySkyImageKeysAt = (now: Date): string[] => {
  const currentKey = mondayKeyOf(now)
  const nextMonday = new Date(`${currentKey}T00:00:00Z`).getTime() + 7 * MS_PER_DAY
  const isNextWeekDue = now.getTime() >= nextMonday - NEXT_WEEK_LEAD_MS
  return isNextWeekDue ? [currentKey, mondayKeyOf(new Date(nextMonday))] : [currentKey]
}

export const runWeeklySkyImageSweepTick = async (
  log: FastifyBaseLogger,
  now: Date = new Date(),
): Promise<void> => {
  const isClaimed = await claimIntervalTick(log, LOCK_ID, LOCK_TTL_MS)
  if (!isClaimed) return

  for (const weekKey of weeklySkyImageKeysAt(now)) {
    await holdIntervalLock(LOCK_ID)
    await ensureWeeklySkyImage(weekKey, now, log)
  }
}

export const startWeeklySkyImageSweep = (log: FastifyBaseLogger): NodeJS.Timeout => {
  const tick = (): void => {
    void runWeeklySkyImageSweepTick(log).catch((error) => {
      log.error(
        { event: 'weekly_sky_image.sweep_failed', err: error },
        'Weekly sky image sweep failed',
      )
    })
  }

  tick()
  const interval = setInterval(tick, SWEEP_INTERVAL_MS)
  interval.unref()
  return interval
}
