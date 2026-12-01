import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { FastifyBaseLogger } from 'fastify'
import { fetchCurrentSnapshot } from './open-meteo.client'

const PER_ATTEMPT_TIMEOUT_MS = 4_000
const RETRY_DELAY_MS = 200
const WORST_CASE_MS = PER_ATTEMPT_TIMEOUT_MS * 2 + RETRY_DELAY_MS

const OPEN_METEO_BODY = {
  current: {
    temperature_2m: 24.5,
    apparent_temperature: 26.1,
    weather_code: 3,
    cloud_cover: 62,
    precipitation: 0,
    relative_humidity_2m: 58,
    pressure_msl: 1014.2,
    wind_speed_10m: 3.4,
    is_day: 1,
  },
  daily: {
    uv_index_max: [7.2],
    sunrise: ['2026-07-01T06:24'],
    sunset: ['2026-07-01T21:26'],
  },
  utc_offset_seconds: 7200,
}

const okResponse = () =>
  ({ ok: true, status: 200, json: async () => OPEN_METEO_BODY }) as unknown as Response

const statusResponse = (status: number) =>
  ({ ok: false, status, json: async () => ({}) }) as unknown as Response

const neverResolvingUntilAbort = (init?: RequestInit): Promise<Response> =>
  new Promise((_, reject) => {
    init?.signal?.addEventListener('abort', () => {
      reject(new Error('The operation was aborted'))
    })
  })

const slowResponse = (afterMs: number, init?: RequestInit): Promise<Response> =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => resolve(okResponse()), afterMs)
    init?.signal?.addEventListener('abort', () => {
      clearTimeout(timer)
      reject(new Error('The operation was aborted'))
    })
  })

const fetchSpy = vi.fn()

const logSpy = { info: vi.fn() } as unknown as FastifyBaseLogger

const loggedEvents = (event: string) =>
  (logSpy.info as unknown as ReturnType<typeof vi.fn>).mock.calls
    .map(([payload]) => payload as Record<string, unknown>)
    .filter((payload) => payload?.event === event)

describe('[open-meteo.client] retry', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-07-01T12:05:00.000Z'))
    fetchSpy.mockReset()
    ;(logSpy.info as unknown as ReturnType<typeof vi.fn>).mockReset()
    vi.stubGlobal('fetch', fetchSpy)
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('Given a first attempt that times out and a retry that succeeds, should return the snapshot', async () => {
    fetchSpy
      .mockImplementationOnce((_url: string, init?: RequestInit) =>
        neverResolvingUntilAbort(init),
      )
      .mockImplementationOnce(async () => okResponse())

    const pending = fetchCurrentSnapshot(41.38, 2.17, logSpy)
    await vi.advanceTimersByTimeAsync(WORST_CASE_MS)
    const snapshot = await pending

    expect(snapshot?.temperatureC).toBe(24.5)
    expect(snapshot?.utcOffsetSeconds).toBe(7200)
    expect(fetchSpy).toHaveBeenCalledTimes(2)
  })

  it('Given a first attempt that times out, should log the failure as retrying and log the recovery', async () => {
    fetchSpy
      .mockImplementationOnce((_url: string, init?: RequestInit) =>
        neverResolvingUntilAbort(init),
      )
      .mockImplementationOnce(async () => okResponse())

    const pending = fetchCurrentSnapshot(41.38, 2.17, logSpy)
    await vi.advanceTimersByTimeAsync(WORST_CASE_MS)
    await pending

    expect(loggedEvents('weather.fetch.failed')).toEqual([
      expect.objectContaining({ attempt: 1, willRetry: true, err: expect.any(Error) }),
    ])
    expect(loggedEvents('weather.fetch.recovered')).toEqual([
      expect.objectContaining({ attempt: 2 }),
    ])
  })

  it('Given both attempts time out, should still be waiting a millisecond before the total budget and give up exactly on it', async () => {
    fetchSpy.mockImplementation((_url: string, init?: RequestInit) =>
      neverResolvingUntilAbort(init),
    )

    let settled = false
    const pending = fetchCurrentSnapshot(41.38, 2.17, logSpy).then((result) => {
      settled = true
      return result
    })

    await vi.advanceTimersByTimeAsync(WORST_CASE_MS - 1)
    expect(settled).toBe(false)

    await vi.advanceTimersByTimeAsync(1)
    expect(settled).toBe(true)

    const snapshot = await pending

    expect(snapshot).toBeNull()
    expect(fetchSpy).toHaveBeenCalledTimes(2)
    expect(loggedEvents('weather.fetch.failed')).toEqual([
      expect.objectContaining({ attempt: 1, willRetry: true }),
      expect.objectContaining({ attempt: 2, willRetry: false }),
    ])
  })

  it('Given a 4xx on the first attempt, should not retry even when a second attempt would succeed', async () => {
    fetchSpy
      .mockImplementationOnce(async () => statusResponse(400))
      .mockImplementationOnce(async () => okResponse())

    const pending = fetchCurrentSnapshot(41.38, 2.17, logSpy)
    await vi.advanceTimersByTimeAsync(WORST_CASE_MS)
    const snapshot = await pending

    expect(snapshot).toBeNull()
    expect(fetchSpy).toHaveBeenCalledTimes(1)
    expect(loggedEvents('weather.fetch.failed')).toEqual([
      expect.objectContaining({ status: 400, attempt: 1, willRetry: false }),
    ])
  })

  it('Given an upstream that answers a millisecond inside the per-attempt window, should accept it without retrying', async () => {
    fetchSpy
      .mockImplementationOnce((_url: string, init?: RequestInit) =>
        slowResponse(PER_ATTEMPT_TIMEOUT_MS - 1, init),
      )
      .mockImplementationOnce(async () => statusResponse(400))

    const pending = fetchCurrentSnapshot(41.38, 2.17, logSpy)
    await vi.advanceTimersByTimeAsync(WORST_CASE_MS)
    const snapshot = await pending

    expect(snapshot?.temperatureC).toBe(24.5)
    expect(fetchSpy).toHaveBeenCalledTimes(1)
  })

  it('Given an upstream that answers a millisecond outside the per-attempt window, should abort it and retry', async () => {
    fetchSpy
      .mockImplementationOnce((_url: string, init?: RequestInit) =>
        slowResponse(PER_ATTEMPT_TIMEOUT_MS + 1, init),
      )
      .mockImplementationOnce(async () => statusResponse(400))

    const pending = fetchCurrentSnapshot(41.38, 2.17, logSpy)
    await vi.advanceTimersByTimeAsync(WORST_CASE_MS)
    const snapshot = await pending

    expect(snapshot).toBeNull()
    expect(fetchSpy).toHaveBeenCalledTimes(2)
    expect(loggedEvents('weather.fetch.failed')).toEqual([
      expect.objectContaining({ attempt: 1, willRetry: true, err: expect.any(Error) }),
      expect.objectContaining({ status: 400, attempt: 2, willRetry: false }),
    ])
  })

  it('Given a 5xx on the first attempt, should hold the retry until the delay has elapsed and then recover', async () => {
    fetchSpy
      .mockImplementationOnce(async () => statusResponse(503))
      .mockImplementationOnce(async () => okResponse())

    const pending = fetchCurrentSnapshot(41.38, 2.17, logSpy)
    await vi.advanceTimersByTimeAsync(RETRY_DELAY_MS - 1)
    expect(fetchSpy).toHaveBeenCalledTimes(1)

    await vi.advanceTimersByTimeAsync(1)
    expect(fetchSpy).toHaveBeenCalledTimes(2)

    const snapshot = await pending

    expect(snapshot?.temperatureC).toBe(24.5)
  })

  it('Given a 429 on the first attempt, should retry and return the recovered snapshot', async () => {
    fetchSpy
      .mockImplementationOnce(async () => statusResponse(429))
      .mockImplementationOnce(async () => okResponse())

    const pending = fetchCurrentSnapshot(41.38, 2.17, logSpy)
    await vi.advanceTimersByTimeAsync(WORST_CASE_MS)
    const snapshot = await pending

    expect(snapshot?.temperatureC).toBe(24.5)
    expect(fetchSpy).toHaveBeenCalledTimes(2)
  })

  it('Given a first attempt that succeeds, should not retry and should not log a recovery', async () => {
    fetchSpy.mockImplementationOnce(async () => okResponse())

    const snapshot = await fetchCurrentSnapshot(41.38, 2.17, logSpy)

    expect(snapshot?.temperatureC).toBe(24.5)
    expect(fetchSpy).toHaveBeenCalledTimes(1)
    expect(loggedEvents('weather.fetch.recovered')).toEqual([])
    expect(loggedEvents('weather.fetch.failed')).toEqual([])
  })
})
