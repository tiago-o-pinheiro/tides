import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { WeatherSnapshotInput } from '../../modules/weather/open-meteo.client'

const { fetchCurrentSnapshotSpy } = vi.hoisted(() => ({
  fetchCurrentSnapshotSpy: vi.fn(),
}))

vi.mock('../../modules/weather/open-meteo.client', () => ({
  fetchCurrentSnapshot: fetchCurrentSnapshotSpy,
}))

import {
  getCachedWeatherSnapshot,
  resetWeatherCache,
  thirtyMinuteBucketKey,
  weatherCacheKey,
} from './weather-cache'

const SNAPSHOT_STUB = {
  temperatureC: 24.5,
  utcOffsetSeconds: 7200,
} as WeatherSnapshotInput

describe('[weather-cache] keys', () => {
  it('Given instants inside the same 30-minute UTC window, should produce the same bucket key', () => {
    expect(thirtyMinuteBucketKey(new Date('2026-07-01T12:00:00.000Z'))).toBe(
      '2026-07-01T12:00:00.000Z',
    )
    expect(thirtyMinuteBucketKey(new Date('2026-07-01T12:29:59.999Z'))).toBe(
      '2026-07-01T12:00:00.000Z',
    )
    expect(thirtyMinuteBucketKey(new Date('2026-07-01T12:30:00.000Z'))).toBe(
      '2026-07-01T12:30:00.000Z',
    )
  })

  it('Given coords within the same 0.1-degree cell, should produce the same key', () => {
    const at = new Date('2026-07-01T12:05:00.000Z')
    expect(weatherCacheKey(at, 41.38, 2.17)).toBe(weatherCacheKey(at, 41.42, 2.21))
  })

  it('Given coords in different 0.1-degree cells, should produce different keys', () => {
    const at = new Date('2026-07-01T12:05:00.000Z')
    expect(weatherCacheKey(at, 41.38, 2.17)).not.toBe(weatherCacheKey(at, 41.58, 2.17))
  })
})

describe('[weather-cache] snapshot memo', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-07-01T12:05:00.000Z'))
    resetWeatherCache()
    fetchCurrentSnapshotSpy.mockReset().mockResolvedValue(SNAPSHOT_STUB)
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given two reads from nearby coords inside one bucket, should fetch once', async () => {
    const first = await getCachedWeatherSnapshot(41.38, 2.17)
    const second = await getCachedWeatherSnapshot(41.42, 2.21)

    expect(fetchCurrentSnapshotSpy).toHaveBeenCalledTimes(1)
    expect(fetchCurrentSnapshotSpy).toHaveBeenCalledWith(41.38, 2.17, undefined)
    expect(first).toBe(SNAPSHOT_STUB)
    expect(second).toBe(SNAPSHOT_STUB)
  })

  it('Given a read from a different 0.1-degree cell, should fetch separately', async () => {
    await getCachedWeatherSnapshot(41.38, 2.17)
    await getCachedWeatherSnapshot(38.72, -9.14)

    expect(fetchCurrentSnapshotSpy).toHaveBeenCalledTimes(2)
  })

  it('Given a read in the next bucket, should refetch while keeping the previous bucket cached', async () => {
    await getCachedWeatherSnapshot(41.38, 2.17)

    vi.setSystemTime(new Date('2026-07-01T12:35:00.000Z'))
    await getCachedWeatherSnapshot(41.38, 2.17)
    expect(fetchCurrentSnapshotSpy).toHaveBeenCalledTimes(2)

    vi.setSystemTime(new Date('2026-07-01T12:29:00.000Z'))
    await getCachedWeatherSnapshot(41.38, 2.17)
    expect(fetchCurrentSnapshotSpy).toHaveBeenCalledTimes(2)
  })

  it('Given a read two buckets later, should have evicted the oldest entry', async () => {
    await getCachedWeatherSnapshot(41.38, 2.17)

    vi.setSystemTime(new Date('2026-07-01T12:35:00.000Z'))
    await getCachedWeatherSnapshot(41.38, 2.17)

    vi.setSystemTime(new Date('2026-07-01T13:05:00.000Z'))
    await getCachedWeatherSnapshot(41.38, 2.17)
    expect(fetchCurrentSnapshotSpy).toHaveBeenCalledTimes(3)

    vi.setSystemTime(new Date('2026-07-01T12:05:00.000Z'))
    await getCachedWeatherSnapshot(41.38, 2.17)
    expect(fetchCurrentSnapshotSpy).toHaveBeenCalledTimes(4)
  })

  it('Given a failed fetch (null), should not cache and retry on the next read', async () => {
    fetchCurrentSnapshotSpy.mockResolvedValueOnce(null)

    const failed = await getCachedWeatherSnapshot(41.38, 2.17)
    expect(failed).toBeNull()

    const retried = await getCachedWeatherSnapshot(41.38, 2.17)
    expect(retried).toBe(SNAPSHOT_STUB)
    expect(fetchCurrentSnapshotSpy).toHaveBeenCalledTimes(2)
  })

  it('Given N concurrent reads for the same cache key, should fetch only once', async () => {
    let resolveFetch: (value: WeatherSnapshotInput) => void = () => {}
    fetchCurrentSnapshotSpy.mockReset().mockReturnValueOnce(
      new Promise((resolve) => {
        resolveFetch = resolve
      }),
    )

    const requests = Promise.all([
      getCachedWeatherSnapshot(41.38, 2.17),
      getCachedWeatherSnapshot(41.4, 2.19),
      getCachedWeatherSnapshot(41.42, 2.21),
    ])

    resolveFetch(SNAPSHOT_STUB)
    const results = await requests

    expect(fetchCurrentSnapshotSpy).toHaveBeenCalledTimes(1)
    expect(results).toEqual([SNAPSHOT_STUB, SNAPSHOT_STUB, SNAPSHOT_STUB])
  })
})
