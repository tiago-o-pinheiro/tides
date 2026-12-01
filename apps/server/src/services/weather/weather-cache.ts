import type { FastifyBaseLogger } from 'fastify'
import {
  fetchCurrentSnapshot,
  type WeatherSnapshotInput,
} from '../../modules/weather/open-meteo.client'

const THIRTY_MINUTES_MS = 30 * 60 * 1000

export const thirtyMinuteBucketKey = (date: Date): string =>
  new Date(
    Math.floor(date.getTime() / THIRTY_MINUTES_MS) * THIRTY_MINUTES_MS,
  ).toISOString()

export const previousThirtyMinuteBucketKey = (date: Date): string =>
  thirtyMinuteBucketKey(new Date(date.getTime() - THIRTY_MINUTES_MS))

export const weatherCacheKey = (date: Date, lat: number, lng: number): string =>
  `${thirtyMinuteBucketKey(date)}|${lat.toFixed(1)},${lng.toFixed(1)}`

const snapshotCache = new Map<string, WeatherSnapshotInput>()
const inFlightFetches = new Map<string, Promise<WeatherSnapshotInput | null>>()

export const getCachedWeatherSnapshot = async (
  lat: number,
  lng: number,
  log?: FastifyBaseLogger,
): Promise<WeatherSnapshotInput | null> => {
  const now = new Date()
  const key = weatherCacheKey(now, lat, lng)

  const cached = snapshotCache.get(key)
  if (cached) return cached

  const inFlight = inFlightFetches.get(key)
  if (inFlight) return inFlight

  const fetch = fetchAndCacheSnapshot(key, lat, lng, now, log)
  inFlightFetches.set(key, fetch)
  try {
    return await fetch
  } finally {
    inFlightFetches.delete(key)
  }
}

const fetchAndCacheSnapshot = async (
  key: string,
  lat: number,
  lng: number,
  now: Date,
  log?: FastifyBaseLogger,
): Promise<WeatherSnapshotInput | null> => {
  const snapshot = await fetchCurrentSnapshot(lat, lng, log)
  if (snapshot === null) return null

  snapshotCache.set(key, snapshot)
  const keptBuckets = [thirtyMinuteBucketKey(now), previousThirtyMinuteBucketKey(now)]
  for (const existing of [...snapshotCache.keys()]) {
    if (!keptBuckets.some((bucket) => existing.startsWith(bucket))) {
      snapshotCache.delete(existing)
    }
  }
  return snapshot
}

export const resetWeatherCache = (): void => {
  snapshotCache.clear()
  inFlightFetches.clear()
}
