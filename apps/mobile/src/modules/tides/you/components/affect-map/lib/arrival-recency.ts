import { epochDayFromDayKey, localDayKeyOf } from '@tides/astro'

/**
 * The halo says *the newest light is recent, and it is this one*. The per-id
 * guard alone cannot say that: `lastAnnouncedEntryId` lives in the local cache,
 * so a reinstall or a first sign-in on a new device leaves it null over an
 * intact archive.
 */
export const ARRIVAL_RECENCY_DAYS = 2

const deviceTimeZone = (): string => Intl.DateTimeFormat().resolvedOptions().timeZone

export const dayKeysSinceCapture = (capturedAt: string, now: Date): number | null => {
  const captured = new Date(capturedAt)
  if (Number.isNaN(captured.getTime())) return null
  const timeZone = deviceTimeZone()
  return (
    epochDayFromDayKey(localDayKeyOf(now, timeZone)) -
    epochDayFromDayKey(localDayKeyOf(captured, timeZone))
  )
}

/**
 * A ceiling, not a band — a device clock running ahead yields a negative
 * difference and must not silence a genuine arrival.
 */
export const isArrivalRecent = (
  capturedAt: string | null | undefined,
  now: Date = new Date(),
): boolean => {
  if (capturedAt === null || capturedAt === undefined) return false
  const difference = dayKeysSinceCapture(capturedAt, now)
  return difference !== null && difference <= ARRIVAL_RECENCY_DAYS
}
