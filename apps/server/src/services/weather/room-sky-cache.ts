import { type Models } from '@tides/models'
import { previousThirtyMinuteBucketKey, thirtyMinuteBucketKey } from './weather-cache'

type RoomSkySummary = Models.RoomSky | null

const summaryCache = new Map<string, RoomSkySummary>()
const inFlightComputes = new Map<string, Promise<RoomSkySummary>>()

export const readThroughRoomSky = async (
  compute: (bucketKey: string) => Promise<RoomSkySummary>,
): Promise<RoomSkySummary> => {
  const now = new Date()
  const key = thirtyMinuteBucketKey(now)

  if (summaryCache.has(key)) return summaryCache.get(key) ?? null

  const inFlight = inFlightComputes.get(key)
  if (inFlight) return inFlight

  // The compute is handed the bucket key, never `now`, and the key it is handed
  // becomes the summary's `computedAt`. This is not tidiness: the compute fires
  // lazily for whichever user's app opens first in a bucket, so a real
  // wall-clock timestamp would publish to every other user the moment an
  // unnamed user opened Tides. A "let's make it precise" refactor is how that
  // leak arrives, and it has no visible symptom.
  const pending = computeAndCache(key, now, compute)
  inFlightComputes.set(key, pending)
  try {
    return await pending
  } finally {
    inFlightComputes.delete(key)
  }
}

const computeAndCache = async (
  key: string,
  now: Date,
  compute: (bucketKey: string) => Promise<RoomSkySummary>,
): Promise<RoomSkySummary> => {
  const summary = await compute(key)
  summaryCache.set(key, summary)

  const keptBuckets = [thirtyMinuteBucketKey(now), previousThirtyMinuteBucketKey(now)]
  for (const existing of [...summaryCache.keys()]) {
    if (!keptBuckets.includes(existing)) summaryCache.delete(existing)
  }
  return summary
}

export const resetRoomSkyCache = (): void => {
  summaryCache.clear()
  inFlightComputes.clear()
}
