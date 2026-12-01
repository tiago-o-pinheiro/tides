import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getCachedWeatherSnapshot, resetWeatherCache } from './weather-cache'

const PER_ATTEMPT_TIMEOUT_MS = 4_000
const RETRY_DELAY_MS = 200
const WORST_CASE_MS = PER_ATTEMPT_TIMEOUT_MS * 2 + RETRY_DELAY_MS

const OPEN_METEO_BODY = {
  current: { temperature_2m: 24.5 },
  daily: { uv_index_max: [7.2] },
  utc_offset_seconds: 7200,
}

const okResponse = () =>
  ({ ok: true, status: 200, json: async () => OPEN_METEO_BODY }) as unknown as Response

const neverResolvingUntilAbort = (init?: RequestInit): Promise<Response> =>
  new Promise((_, reject) => {
    init?.signal?.addEventListener('abort', () => {
      reject(new Error('The operation was aborted'))
    })
  })

const fetchSpy = vi.fn()

describe('[weather-cache] coalescing across a client retry', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-07-01T12:05:00.000Z'))
    resetWeatherCache()
    fetchSpy.mockReset()
    vi.stubGlobal('fetch', fetchSpy)
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('Given concurrent reads for one cache key while a retry is pending, should make no extra upstream attempts', async () => {
    fetchSpy
      .mockImplementationOnce((_url: string, init?: RequestInit) =>
        neverResolvingUntilAbort(init),
      )
      .mockImplementationOnce(async () => okResponse())

    const first = getCachedWeatherSnapshot(41.38, 2.17)
    await vi.advanceTimersByTimeAsync(PER_ATTEMPT_TIMEOUT_MS)

    const duringRetry = [
      getCachedWeatherSnapshot(41.4, 2.19),
      getCachedWeatherSnapshot(41.42, 2.21),
    ]
    await vi.advanceTimersByTimeAsync(RETRY_DELAY_MS)

    const results = await Promise.all([first, ...duringRetry])

    expect(fetchSpy).toHaveBeenCalledTimes(2)
    expect(results.map((snapshot) => snapshot?.temperatureC)).toEqual([24.5, 24.5, 24.5])
  })

  it('Given both attempts fail, should return null without poisoning the bucket', async () => {
    fetchSpy.mockImplementation((_url: string, init?: RequestInit) =>
      neverResolvingUntilAbort(init),
    )

    const failing = getCachedWeatherSnapshot(41.38, 2.17)
    await vi.advanceTimersByTimeAsync(WORST_CASE_MS)

    expect(await failing).toBeNull()
    expect(fetchSpy).toHaveBeenCalledTimes(2)

    fetchSpy.mockReset().mockImplementationOnce(async () => okResponse())
    const recovered = await getCachedWeatherSnapshot(41.38, 2.17)

    expect(recovered?.temperatureC).toBe(24.5)
    expect(fetchSpy).toHaveBeenCalledTimes(1)
  })
})
