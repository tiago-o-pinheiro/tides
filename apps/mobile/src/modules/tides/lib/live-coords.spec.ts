import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LIVE_ANCHOR_MAX_FIX_AGE_MS } from '@tides/models'
import {
  APPROXIMATE_CACHED_FIX_MAX_AGE_MS,
  APPROXIMATE_CACHED_FIX_REQUIRED_ACCURACY_M,
  CACHED_FIX_MAX_AGE_MS,
  CACHED_FIX_REQUIRED_ACCURACY_M,
  LIVE_COORDS_COMPOSE_TIMEOUT_MS,
  LIVE_COORDS_TIMEOUT_MS,
  readLiveCoords,
  weatherAnchorFrom,
  type LiveCoordsRead,
} from './live-coords'

type CachedFix = {
  latitude: number
  longitude: number
  ageMs: number
  accuracy: number
}

const mocks = vi.hoisted(() => ({
  permissionStatus: 'granted' as string,
  androidAccuracy: undefined as 'fine' | 'coarse' | undefined,
  cachedFix: null as {
    latitude: number
    longitude: number
    ageMs: number
    accuracy: number
  } | null,
  getForegroundPermissionsAsync: vi.fn(),
  getLastKnownPositionAsync: vi.fn(),
  getCurrentPositionAsync: vi.fn(),
}))

vi.mock('expo-location', () => ({
  Accuracy: { Low: 2, Balanced: 3 },
  getForegroundPermissionsAsync: mocks.getForegroundPermissionsAsync,
  getLastKnownPositionAsync: mocks.getLastKnownPositionAsync,
  getCurrentPositionAsync: mocks.getCurrentPositionAsync,
}))

const HOME = { latitude: 41.3874, longitude: 2.1686 }
const AWAY = { latitude: -23.5505, longitude: -46.6333 }

const ONE_MINUTE_MS = 60_000
const FIVE_MINUTES_MS = 5 * 60 * 1000
const TWO_HOURS_MS = 2 * 60 * 60 * 1000
const AGE_MEASUREMENT_SLACK_MS = 10_000

const positionOf = (
  coords: { latitude: number; longitude: number },
  ageMs = 0,
  accuracy = 1200,
) => ({
  coords: {
    latitude: coords.latitude,
    longitude: coords.longitude,
    altitude: null,
    accuracy,
    altitudeAccuracy: null,
    heading: null,
    speed: null,
  },
  timestamp: Date.now() - ageMs,
})

type MockPosition = ReturnType<typeof positionOf>

const deferredPosition = () => {
  let resolve!: (position: MockPosition) => void
  const promise = new Promise<MockPosition>((r) => {
    resolve = r
  })
  return { promise, resolve }
}

const givenCachedFix = (fix: CachedFix | null): void => {
  mocks.cachedFix = fix
}

const givenPermission = (status: string): void => {
  mocks.permissionStatus = status
}

const givenAndroidGrant = (accuracy: 'fine' | 'coarse'): void => {
  mocks.androidAccuracy = accuracy
}

const ANDROID_APPROXIMATE_ACCURACY_M = 2000
const SIX_MINUTES_MS = 6 * 60 * 1000

const givenFreshReadHangs = (): void => {
  mocks.getCurrentPositionAsync.mockImplementation(() => new Promise(() => undefined))
}

const expectLiveFix = (
  result: LiveCoordsRead,
  coords: { latitude: number; longitude: number },
  ageMs: number,
): void => {
  expect(result).toMatchObject({ status: 'live', ...coords })
  if (result.status !== 'live') return
  expect(result.ageMs).toBeGreaterThanOrEqual(ageMs)
  expect(result.ageMs).toBeLessThan(ageMs + AGE_MEASUREMENT_SLACK_MS)
}

beforeEach(() => {
  givenPermission('granted')
  givenCachedFix(null)
  mocks.androidAccuracy = undefined

  mocks.getForegroundPermissionsAsync.mockReset()
  mocks.getForegroundPermissionsAsync.mockImplementation(async () => ({
    status: mocks.permissionStatus,
    ...(mocks.androidAccuracy ? { android: { accuracy: mocks.androidAccuracy } } : {}),
  }))

  mocks.getLastKnownPositionAsync.mockReset()
  mocks.getLastKnownPositionAsync.mockImplementation(
    async (options?: { maxAge?: number; requiredAccuracy?: number }) => {
      const fix = mocks.cachedFix
      if (!fix) return null
      if (options?.maxAge !== undefined && fix.ageMs > options.maxAge) return null
      if (
        options?.requiredAccuracy !== undefined &&
        fix.accuracy > options.requiredAccuracy
      ) {
        return null
      }
      return positionOf(fix, fix.ageMs, fix.accuracy)
    },
  )

  mocks.getCurrentPositionAsync.mockReset()
  mocks.getCurrentPositionAsync.mockImplementation(async () => positionOf(AWAY))
})

afterEach(() => {
  vi.useRealTimers()
})

describe('[readLiveCoords] the fresh read wins', () => {
  it('Given a recent cached fix and a fresh read that lands, should keep the fresh fix', async () => {
    givenCachedFix({ ...HOME, ageMs: ONE_MINUTE_MS, accuracy: 800 })

    expectLiveFix(await readLiveCoords(), AWAY, 0)
  })

  it('Given a recent cached fix, should still ask the operating system for a fresh read', async () => {
    givenCachedFix({ ...HOME, ageMs: ONE_MINUTE_MS, accuracy: 800 })

    await readLiveCoords()

    expect(mocks.getCurrentPositionAsync).toHaveBeenCalledTimes(1)
  })

  it('Given the fresh read is still in flight, should already have asked for the cached fix alongside it', async () => {
    vi.useFakeTimers()
    givenFreshReadHangs()

    const pending = readLiveCoords()
    await vi.advanceTimersByTimeAsync(0)

    expect(mocks.getLastKnownPositionAsync).toHaveBeenCalledTimes(1)
    expect(mocks.getCurrentPositionAsync).toHaveBeenCalledTimes(1)

    await vi.advanceTimersByTimeAsync(LIVE_COORDS_TIMEOUT_MS)
    await pending
  })

  it('Given the operating system hands back a fresh read older than the cached fix, should keep the newer one', async () => {
    givenCachedFix({ ...HOME, ageMs: 10_000, accuracy: 800 })
    mocks.getCurrentPositionAsync.mockImplementation(async () =>
      positionOf(AWAY, ONE_MINUTE_MS),
    )

    expectLiveFix(await readLiveCoords(), HOME, 10_000)
  })

  it('Given a compose-time budget and a recent cached fix, should wait for the fresh read rather than settle on the cache', async () => {
    vi.useFakeTimers()
    givenCachedFix({ ...HOME, ageMs: ONE_MINUTE_MS, accuracy: 800 })
    const fresh = deferredPosition()
    mocks.getCurrentPositionAsync.mockImplementation(() => fresh.promise)

    const pending = readLiveCoords({ timeoutMs: LIVE_COORDS_COMPOSE_TIMEOUT_MS })
    await vi.advanceTimersByTimeAsync(LIVE_COORDS_TIMEOUT_MS + 1)
    fresh.resolve(positionOf(AWAY))
    await vi.advanceTimersByTimeAsync(0)

    expectLiveFix(await pending, AWAY, 0)
  })

  it('Given a fresh read is needed, should forbid the OS settings dialog rather than interrupt the hold', async () => {
    await readLiveCoords()

    expect(mocks.getCurrentPositionAsync).toHaveBeenCalledWith({
      accuracy: 3,
      mayShowUserSettingsDialog: false,
    })
  })
})

describe('[readLiveCoords] only a recent fix counts as live', () => {
  it('Given the cached-fix window, should accept nothing older than a few minutes', () => {
    expect(CACHED_FIX_MAX_AGE_MS).toBeLessThanOrEqual(FIVE_MINUTES_MS)
  })

  it('Given a cached fix, should constrain the read by both max age and required accuracy', async () => {
    await readLiveCoords()

    expect(mocks.getLastKnownPositionAsync).toHaveBeenCalledWith({
      maxAge: CACHED_FIX_MAX_AGE_MS,
      requiredAccuracy: CACHED_FIX_REQUIRED_ACCURACY_M,
    })
  })

  it('Given the cached-fix accuracy bar, should be tight enough to name a town', () => {
    expect(CACHED_FIX_REQUIRED_ACCURACY_M).toBeLessThanOrEqual(1000)
  })

  it('Given a cached fix only as coarse as a metro area, should not take it over a fresh read', async () => {
    givenCachedFix({ ...HOME, ageMs: ONE_MINUTE_MS, accuracy: 4000 })

    expectLiveFix(await readLiveCoords(), AWAY, 0)
  })

  it('Given the user shared only an approximate fix, should still return it as the live fix', async () => {
    mocks.getCurrentPositionAsync.mockImplementation(async () => positionOf(HOME, 0, 3500))

    expectLiveFix(await readLiveCoords(), HOME, 0)
  })

  it('Given any read, should never ask the device for a fix older than the cached max age', async () => {
    vi.useFakeTimers()
    givenCachedFix({ ...HOME, ageMs: TWO_HOURS_MS, accuracy: 800 })
    givenFreshReadHangs()

    const pending = readLiveCoords()
    await vi.advanceTimersByTimeAsync(LIVE_COORDS_TIMEOUT_MS)
    await pending

    expect(mocks.getLastKnownPositionAsync).toHaveBeenCalledTimes(1)
    expect(mocks.getLastKnownPositionAsync).toHaveBeenCalledWith(
      expect.objectContaining({ maxAge: CACHED_FIX_MAX_AGE_MS }),
    )
  })

  it('Given a recent cached fix and a fresh read that times out, should use the cached fix', async () => {
    vi.useFakeTimers()
    givenCachedFix({ ...HOME, ageMs: ONE_MINUTE_MS, accuracy: 800 })
    givenFreshReadHangs()

    const pending = readLiveCoords()
    await vi.advanceTimersByTimeAsync(LIVE_COORDS_TIMEOUT_MS)

    expectLiveFix(await pending, HOME, ONE_MINUTE_MS)
  })

  it('Given a recent cached fix and location services off, should use the cached fix', async () => {
    givenCachedFix({ ...HOME, ageMs: ONE_MINUTE_MS, accuracy: 800 })
    mocks.getCurrentPositionAsync.mockImplementation(async () => {
      throw new Error('Location services are disabled')
    })

    expectLiveFix(await readLiveCoords(), HOME, ONE_MINUTE_MS)
  })

  it('Given a cached fix older than the max age, should reject it and use the fresh fix', async () => {
    givenCachedFix({ ...HOME, ageMs: CACHED_FIX_MAX_AGE_MS + 1, accuracy: 800 })

    expectLiveFix(await readLiveCoords(), AWAY, 0)
  })

  it('Given a cached fix less accurate than required, should reject it and use the fresh fix', async () => {
    givenCachedFix({
      ...HOME,
      ageMs: ONE_MINUTE_MS,
      accuracy: CACHED_FIX_REQUIRED_ACCURACY_M + 1,
    })

    expectLiveFix(await readLiveCoords(), AWAY, 0)
  })

  it('Given the fresh read times out and the device holds only a two-hour-old fix, should report no fix rather than call it live', async () => {
    vi.useFakeTimers()
    givenCachedFix({ ...HOME, ageMs: TWO_HOURS_MS, accuracy: 800 })
    givenFreshReadHangs()

    const pending = readLiveCoords()
    await vi.advanceTimersByTimeAsync(LIVE_COORDS_TIMEOUT_MS)

    expect(await pending).toEqual({ status: 'unavailable', reason: 'no-fix' })
  })

  it('Given the fresh read throws and the device holds only a two-hour-old fix, should report the error rather than call it live', async () => {
    givenCachedFix({ ...HOME, ageMs: TWO_HOURS_MS, accuracy: 800 })
    mocks.getCurrentPositionAsync.mockImplementation(async () => {
      throw new Error('location services unavailable')
    })

    expect(await readLiveCoords()).toEqual({ status: 'unavailable', reason: 'error' })
  })

  it('Given a cached fix is used, should carry its age so the server can judge finality', async () => {
    vi.useFakeTimers()
    givenCachedFix({ ...HOME, ageMs: ONE_MINUTE_MS, accuracy: 800 })
    givenFreshReadHangs()

    const pending = readLiveCoords()
    await vi.advanceTimersByTimeAsync(LIVE_COORDS_TIMEOUT_MS)
    const result = await pending

    expect(result.status).toBe('live')
    if (result.status !== 'live') return
    expect(weatherAnchorFrom(result).weatherFixAgeMs).toBeGreaterThanOrEqual(ONE_MINUTE_MS)
  })
})

describe('[readLiveCoords] degrading without a fix', () => {
  it('Given no cached fix at all, should use the fresh fix', async () => {
    expectLiveFix(await readLiveCoords(), AWAY, 0)
  })

  it('Given permission is not granted, should report it without touching location', async () => {
    givenPermission('denied')
    givenCachedFix({ ...HOME, ageMs: ONE_MINUTE_MS, accuracy: 800 })

    const result = await readLiveCoords()

    expect(result).toEqual({ status: 'unavailable', reason: 'permission-not-granted' })
    expect(mocks.getLastKnownPositionAsync).not.toHaveBeenCalled()
    expect(mocks.getCurrentPositionAsync).not.toHaveBeenCalled()
  })

  it('Given location services are off and no recent fix, should degrade to no coordinates without prompting', async () => {
    mocks.getCurrentPositionAsync.mockImplementation(async () => {
      throw new Error('Location services are disabled')
    })

    const result = await readLiveCoords()

    expect(result).toEqual({ status: 'unavailable', reason: 'error' })
    expect(mocks.getCurrentPositionAsync).toHaveBeenCalledWith(
      expect.objectContaining({ mayShowUserSettingsDialog: false }),
    )
  })

  it('Given the fresh read never resolves and the device holds no fix, should give up at the timeout', async () => {
    vi.useFakeTimers()
    givenFreshReadHangs()

    const pending = readLiveCoords()
    await vi.advanceTimersByTimeAsync(LIVE_COORDS_TIMEOUT_MS)

    expect(await pending).toEqual({ status: 'unavailable', reason: 'no-fix' })
  })

  it('Given the fresh read resolves before the timeout, should not hang on the timer', async () => {
    vi.useFakeTimers()

    const pending = readLiveCoords()
    await vi.advanceTimersByTimeAsync(0)

    expectLiveFix(await pending, AWAY, 0)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('Given the permission check itself throws, should report an error', async () => {
    mocks.getForegroundPermissionsAsync.mockImplementation(async () => {
      throw new Error('no location provider')
    })

    expect(await readLiveCoords()).toEqual({ status: 'unavailable', reason: 'error' })
  })

  it('Given a compose-time budget, should keep listening past the press-sized timeout', async () => {
    vi.useFakeTimers()
    const fresh = deferredPosition()
    mocks.getCurrentPositionAsync.mockImplementation(() => fresh.promise)

    const pending = readLiveCoords({ timeoutMs: LIVE_COORDS_COMPOSE_TIMEOUT_MS })
    await vi.advanceTimersByTimeAsync(LIVE_COORDS_TIMEOUT_MS + 1)
    fresh.resolve(positionOf(AWAY))
    await vi.advanceTimersByTimeAsync(0)

    expectLiveFix(await pending, AWAY, 0)
  })

  it('Given a compose-time budget that also expires, should still give up rather than hang the flow', async () => {
    vi.useFakeTimers()
    givenFreshReadHangs()

    const pending = readLiveCoords({ timeoutMs: LIVE_COORDS_COMPOSE_TIMEOUT_MS })
    await vi.advanceTimersByTimeAsync(LIVE_COORDS_COMPOSE_TIMEOUT_MS)

    expect(await pending).toEqual({ status: 'unavailable', reason: 'no-fix' })
  })

  it('Given the cached-fix read never resolves, should give up at the timeout instead of stalling the save', async () => {
    vi.useFakeTimers()
    mocks.getLastKnownPositionAsync.mockImplementation(() => new Promise(() => undefined))

    const pending = readLiveCoords()
    await vi.advanceTimersByTimeAsync(LIVE_COORDS_TIMEOUT_MS * 2)

    expectLiveFix(await pending, AWAY, 0)
  })

  it('Given the cached-fix read throws, should still use the fresh read rather than report an error', async () => {
    mocks.getLastKnownPositionAsync.mockImplementation(async () => {
      throw new Error('no provider')
    })

    expectLiveFix(await readLiveCoords(), AWAY, 0)
  })
})

describe('[readLiveCoords] an approximate grant', () => {
  it('Given the approximate bounds, should admit an Android approximate fix and nothing coarser than a few kilometres', () => {
    expect(APPROXIMATE_CACHED_FIX_REQUIRED_ACCURACY_M).toBeGreaterThanOrEqual(
      ANDROID_APPROXIMATE_ACCURACY_M,
    )
    expect(APPROXIMATE_CACHED_FIX_REQUIRED_ACCURACY_M).toBeLessThanOrEqual(3000)
  })

  it('Given the approximate window, should stay well inside what the server still calls a live anchor', () => {
    expect(APPROXIMATE_CACHED_FIX_MAX_AGE_MS).toBeLessThan(LIVE_ANCHOR_MAX_FIX_AGE_MS)
  })

  it('Given only an approximate grant, should read the cached fix with the approximate bounds', async () => {
    givenAndroidGrant('coarse')

    await readLiveCoords()

    expect(mocks.getLastKnownPositionAsync).toHaveBeenCalledWith({
      maxAge: APPROXIMATE_CACHED_FIX_MAX_AGE_MS,
      requiredAccuracy: APPROXIMATE_CACHED_FIX_REQUIRED_ACCURACY_M,
    })
  })

  it('Given a precise grant, should keep the town-sized bounds', async () => {
    givenAndroidGrant('fine')

    await readLiveCoords()

    expect(mocks.getLastKnownPositionAsync).toHaveBeenCalledWith({
      maxAge: CACHED_FIX_MAX_AGE_MS,
      requiredAccuracy: CACHED_FIX_REQUIRED_ACCURACY_M,
    })
  })

  it('Given only an approximate grant and a fresh read that times out, should use the approximate cached fix', async () => {
    vi.useFakeTimers()
    givenAndroidGrant('coarse')
    givenCachedFix({ ...HOME, ageMs: ONE_MINUTE_MS, accuracy: ANDROID_APPROXIMATE_ACCURACY_M })
    givenFreshReadHangs()

    const pending = readLiveCoords({ timeoutMs: LIVE_COORDS_COMPOSE_TIMEOUT_MS })
    await vi.advanceTimersByTimeAsync(LIVE_COORDS_COMPOSE_TIMEOUT_MS)

    expectLiveFix(await pending, HOME, ONE_MINUTE_MS + LIVE_COORDS_COMPOSE_TIMEOUT_MS)
  })

  it('Given only an approximate grant and an approximate fix older than the precise window, should still use it when the fresh read fails', async () => {
    givenAndroidGrant('coarse')
    givenCachedFix({ ...HOME, ageMs: SIX_MINUTES_MS, accuracy: ANDROID_APPROXIMATE_ACCURACY_M })
    mocks.getCurrentPositionAsync.mockImplementation(async () => {
      throw new Error('Current location is unavailable')
    })

    expectLiveFix(await readLiveCoords(), HOME, SIX_MINUTES_MS)
  })

  it('Given only an approximate grant and a cached fix coarser than the approximate bar, should not call it live', async () => {
    givenAndroidGrant('coarse')
    givenCachedFix({
      ...HOME,
      ageMs: ONE_MINUTE_MS,
      accuracy: APPROXIMATE_CACHED_FIX_REQUIRED_ACCURACY_M + 1,
    })
    mocks.getCurrentPositionAsync.mockImplementation(async () => {
      throw new Error('Current location is unavailable')
    })

    expect(await readLiveCoords()).toEqual({ status: 'unavailable', reason: 'error' })
  })

  it('Given only an approximate grant and a cached fix older than the approximate window, should not call it live', async () => {
    givenAndroidGrant('coarse')
    givenCachedFix({
      ...HOME,
      ageMs: APPROXIMATE_CACHED_FIX_MAX_AGE_MS + 1,
      accuracy: ANDROID_APPROXIMATE_ACCURACY_M,
    })
    mocks.getCurrentPositionAsync.mockImplementation(async () => {
      throw new Error('Current location is unavailable')
    })

    expect(await readLiveCoords()).toEqual({ status: 'unavailable', reason: 'error' })
  })

  it('Given a precise grant and only an approximate-sized cached fix, should still refuse it', async () => {
    givenAndroidGrant('fine')
    givenCachedFix({ ...HOME, ageMs: ONE_MINUTE_MS, accuracy: ANDROID_APPROXIMATE_ACCURACY_M })
    mocks.getCurrentPositionAsync.mockImplementation(async () => {
      throw new Error('Current location is unavailable')
    })

    expect(await readLiveCoords()).toEqual({ status: 'unavailable', reason: 'error' })
  })

  it('Given only an approximate grant and a fresh read that lands, should still prefer the fresh fix', async () => {
    givenAndroidGrant('coarse')
    givenCachedFix({ ...HOME, ageMs: ONE_MINUTE_MS, accuracy: ANDROID_APPROXIMATE_ACCURACY_M })

    expectLiveFix(await readLiveCoords(), AWAY, 0)
  })
})

describe('[weatherAnchorFrom]', () => {
  it('Given a live fix, should project the coordinates and the fix age onto the entry payload', () => {
    expect(weatherAnchorFrom({ status: 'live', ...AWAY, ageMs: TWO_HOURS_MS })).toEqual({
      weatherLat: -23.55,
      weatherLng: -46.62,
      weatherFixAgeMs: TWO_HOURS_MS,
    })
  })

  it('Given a fix read this instant, should send a zero age rather than omit it', () => {
    expect(weatherAnchorFrom({ status: 'live', ...HOME, ageMs: 0 })).toEqual({
      weatherLat: 41.4,
      weatherLng: 2.16,
      weatherFixAgeMs: 0,
    })
  })
})
