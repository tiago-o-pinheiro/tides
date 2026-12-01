import {
  detectMercuryCycle,
  findLunationInstant,
  findNearestSyzygy,
  getMeanNode,
  getTransitSnapshot,
  type LunationEventType,
  type MercuryCycle,
  type TransitSnapshot,
} from '@tides/astro'

const FIFTEEN_MINUTES_MS = 15 * 60 * 1000
const ONE_DAY_MS = 24 * 60 * 60 * 1000

export const fifteenMinuteBucketKey = (date: Date): string =>
  new Date(
    Math.floor(date.getTime() / FIFTEEN_MINUTES_MS) * FIFTEEN_MINUTES_MS,
  ).toISOString()

export const utcDayBucketKey = (date: Date): string =>
  date.toISOString().slice(0, 10)

const previousFifteenMinuteBucketKey = (date: Date): string =>
  fifteenMinuteBucketKey(new Date(date.getTime() - FIFTEEN_MINUTES_MS))

const previousUtcDayBucketKey = (date: Date): string =>
  utcDayBucketKey(new Date(date.getTime() - ONE_DAY_MS))

// Eviction is relative to wall-clock now, not the requested bucket: a stale
// capturedAt (offline outbox replay) must never evict the hot now-bucket that
// every live request depends on. Kept: current + previous wall-clock bucket,
// plus the just-computed requested key — at most 3 entries per bucket family.
const currentFifteenMinuteBuckets = (): readonly string[] => {
  const now = new Date()
  return [fifteenMinuteBucketKey(now), previousFifteenMinuteBucketKey(now)]
}

const currentUtcDayBuckets = (): readonly string[] => {
  const now = new Date()
  return [utcDayBucketKey(now), previousUtcDayBucketKey(now)]
}

const readThrough = <T>(
  cache: Map<string, T>,
  key: string,
  keptWallClockBuckets: readonly string[],
  compute: () => T,
): T => {
  if (cache.has(key)) return cache.get(key) as T
  const value = compute()
  cache.set(key, value)
  for (const existing of [...cache.keys()]) {
    if (existing === key) continue
    if (!keptWallClockBuckets.some((bucket) => existing.startsWith(bucket))) {
      cache.delete(existing)
    }
  }
  return value
}

const transitSnapshotCache = new Map<string, TransitSnapshot | null>()
const nextDaySnapshotCache = new Map<string, TransitSnapshot | null>()
const meanNodeCache = new Map<string, number | null>()
const mercuryCycleCache = new Map<string, MercuryCycle | null>()
const lunationInstantCache = new Map<string, string | null>()
const nearestSyzygyCache = new Map<string, string | null>()

export const getCachedTransitSnapshot = (date: Date): TransitSnapshot | null =>
  readThrough(
    transitSnapshotCache,
    fifteenMinuteBucketKey(date),
    currentFifteenMinuteBuckets(),
    () => getTransitSnapshot(date),
  )

export const getCachedNextDaySnapshot = (date: Date): TransitSnapshot | null =>
  readThrough(
    nextDaySnapshotCache,
    fifteenMinuteBucketKey(date),
    currentFifteenMinuteBuckets(),
    () => getTransitSnapshot(date),
  )

export const getCachedMeanNode = (date: Date): number | null =>
  readThrough(
    meanNodeCache,
    fifteenMinuteBucketKey(date),
    currentFifteenMinuteBuckets(),
    () => getMeanNode(date),
  )

export const getCachedMercuryCycle = (date: Date): MercuryCycle | null => {
  const cycle = readThrough(
    mercuryCycleCache,
    utcDayBucketKey(date),
    currentUtcDayBuckets(),
    () => detectMercuryCycle(date),
  )
  if (cycle === null) return null
  return {
    phase: cycle.phase,
    cycleAnchor:
      cycle.cycleAnchor === null ? null : new Date(cycle.cycleAnchor.getTime()),
  }
}

export const getCachedLunationInstant = (
  date: Date,
  event: LunationEventType,
): string | null => {
  const bucket = fifteenMinuteBucketKey(date)
  return readThrough(
    lunationInstantCache,
    `${bucket}|${event}`,
    currentFifteenMinuteBuckets(),
    () => findLunationInstant(date, event),
  )
}

export const getCachedNearestSyzygy = (
  date: Date,
  event: LunationEventType,
): string | null => {
  const bucket = fifteenMinuteBucketKey(date)
  return readThrough(
    nearestSyzygyCache,
    `${bucket}|${event}`,
    currentFifteenMinuteBuckets(),
    () => findNearestSyzygy(date, event),
  )
}

export const resetSkyCache = (): void => {
  transitSnapshotCache.clear()
  nextDaySnapshotCache.clear()
  meanNodeCache.clear()
  mercuryCycleCache.clear()
  lunationInstantCache.clear()
  nearestSyzygyCache.clear()
}
