import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { type LiveCoordsRead } from './live-coords'
import { type ResolvedPlace, type SavedPlace } from './resolve-today-place'

const mocks = vi.hoisted(() => ({
  readLiveCoords: vi.fn(),
  resolvePlaceFrom: vi.fn(),
}))

vi.mock('expo-location', () => ({
  Accuracy: { Low: 2 },
  getForegroundPermissionsAsync: async () => ({ status: 'denied' }),
  getLastKnownPositionAsync: async () => null,
  getCurrentPositionAsync: async () => null,
  reverseGeocodeAsync: async () => [],
}))

vi.mock('../../../core/services/cache', () => ({
  placeLabelCache: { read: () => null, write: () => {} },
}))

vi.mock('./live-coords', async () => {
  const actual = await vi.importActual<typeof import('./live-coords')>('./live-coords')
  return { ...actual, readLiveCoords: mocks.readLiveCoords }
})

vi.mock('./resolve-today-place', async () => {
  const actual =
    await vi.importActual<typeof import('./resolve-today-place')>('./resolve-today-place')
  return { ...actual, resolvePlaceFrom: mocks.resolvePlaceFrom }
})

import {
  anchorSessionFix,
  anchorSessionLabel,
  beginAnchorSession,
  clearAnchorSession,
  readAnchorSession,
  refreshAnchorSession,
  settleAnchorPlace,
  settleAnchorSession,
  subscribeAnchorSession,
} from './anchor-session'
import { LIVE_COORDS_COMPOSE_TIMEOUT_MS } from './live-coords'

const BARCELONA: SavedPlace = {
  label: 'Barcelona, Spain',
  latitude: 41.3874,
  longitude: 2.1686,
}

const NO_SAVED_PLACE: SavedPlace = { label: null, latitude: null, longitude: null }

const PALMA_FIX: LiveCoordsRead = {
  status: 'live',
  latitude: 39.5696,
  longitude: 2.6502,
  ageMs: 0,
}

const PALMA: ResolvedPlace = { label: 'Palma', source: 'live', freshness: 'fresh' }
const SAVED_BARCELONA: ResolvedPlace = {
  label: 'Barcelona',
  source: 'saved',
  freshness: 'stale',
}

const GRACE_MS = 1500
const FIVE_MINUTES_MS = 5 * 60 * 1000

const deferred = <T>() => {
  let resolve!: (value: T) => void
  const promise = new Promise<T>((r) => {
    resolve = r
  })
  return { promise, resolve }
}

const flush = async (): Promise<void> => {
  for (let tick = 0; tick < 8; tick += 1) await Promise.resolve()
}

beforeEach(() => {
  clearAnchorSession()
  mocks.readLiveCoords.mockReset()
  mocks.readLiveCoords.mockResolvedValue(PALMA_FIX)
  mocks.resolvePlaceFrom.mockReset()
  mocks.resolvePlaceFrom.mockResolvedValue(PALMA)
})

afterEach(() => {
  vi.useRealTimers()
  clearAnchorSession()
})

describe('[anchor session]', () => {
  it('Given the flow opens, should start the read with the compose-sized budget rather than the press-sized one', () => {
    beginAnchorSession(BARCELONA)

    expect(mocks.readLiveCoords).toHaveBeenCalledWith({
      timeoutMs: LIVE_COORDS_COMPOSE_TIMEOUT_MS,
    })
  })

  it('Given the flow opens twice without closing, should keep the first read rather than start a second', () => {
    beginAnchorSession(BARCELONA)
    beginAnchorSession(BARCELONA)

    expect(mocks.readLiveCoords).toHaveBeenCalledTimes(1)
  })

  it('Given the read settled during the flow, should return the anchor without waiting', async () => {
    beginAnchorSession(BARCELONA)
    await flush()

    const anchor = await settleAnchorSession(GRACE_MS)

    expect(anchor).toMatchObject({ weatherLat: 39.57, weatherLng: 2.64 })
    expect(readAnchorSession().place).toEqual(PALMA)
  })

  it('Given the read is still in flight at commit, should wait for it up to the grace', async () => {
    vi.useFakeTimers()
    const fix = deferred<LiveCoordsRead>()
    mocks.readLiveCoords.mockReturnValue(fix.promise)
    beginAnchorSession(BARCELONA)

    const settling = settleAnchorSession(GRACE_MS)
    await vi.advanceTimersByTimeAsync(GRACE_MS - 1)
    fix.resolve(PALMA_FIX)

    expect(await settling).toMatchObject({ weatherLat: 39.57 })
  })

  it('Given the read outlasts the grace, should commit unanchored rather than hold the save open', async () => {
    vi.useFakeTimers()
    mocks.readLiveCoords.mockReturnValue(new Promise(() => undefined))
    beginAnchorSession(BARCELONA)

    const settling = settleAnchorSession(GRACE_MS)
    await vi.advanceTimersByTimeAsync(GRACE_MS)

    expect(await settling).toBeNull()
    expect(readAnchorSession().place).toBeNull()
  })

  it('Given permission was never granted, should settle immediately with no anchor and no wait', async () => {
    mocks.readLiveCoords.mockResolvedValue({
      status: 'unavailable',
      reason: 'permission-not-granted',
    })
    mocks.resolvePlaceFrom.mockResolvedValue(SAVED_BARCELONA)
    beginAnchorSession(BARCELONA)
    await flush()

    expect(await settleAnchorSession(GRACE_MS)).toBeNull()
    expect(readAnchorSession().place).toEqual(SAVED_BARCELONA)
  })

  it('Given the flow sat open for minutes after the fix landed, should add the elapsed time to the fix age', async () => {
    vi.useFakeTimers()
    beginAnchorSession(BARCELONA)
    await vi.advanceTimersByTimeAsync(0)
    await vi.advanceTimersByTimeAsync(FIVE_MINUTES_MS)

    const anchor = await settleAnchorSession(GRACE_MS)

    expect(anchor?.weatherFixAgeMs).toBeGreaterThanOrEqual(FIVE_MINUTES_MS)
  })

  it('Given a fix that was already an hour old when read, should carry both its own age and the time since', async () => {
    vi.useFakeTimers()
    const ONE_HOUR_MS = 60 * 60 * 1000
    mocks.readLiveCoords.mockResolvedValue({ ...PALMA_FIX, ageMs: ONE_HOUR_MS })
    beginAnchorSession(BARCELONA)
    await vi.advanceTimersByTimeAsync(0)
    await vi.advanceTimersByTimeAsync(FIVE_MINUTES_MS)

    const anchor = await settleAnchorSession(GRACE_MS)

    expect(anchor?.weatherFixAgeMs).toBeGreaterThanOrEqual(ONE_HOUR_MS + FIVE_MINUTES_MS)
  })

  it('Given the flow is closed, should discard the session so the next open reads afresh', async () => {
    beginAnchorSession(BARCELONA)
    await flush()
    clearAnchorSession()

    expect(readAnchorSession()).toEqual({
      settled: false,
      labelSettled: false,
      read: null,
      place: null,
    })
    expect(await settleAnchorSession(GRACE_MS)).toBeNull()
  })

  it('Given the flow is closed and reopened, should start a second read', () => {
    beginAnchorSession(BARCELONA)
    clearAnchorSession()
    beginAnchorSession(BARCELONA)

    expect(mocks.readLiveCoords).toHaveBeenCalledTimes(2)
  })

  it('Given the read has not returned yet, should name no place rather than present the saved one as here', () => {
    mocks.readLiveCoords.mockReturnValue(new Promise(() => undefined))
    beginAnchorSession(BARCELONA)

    expect(readAnchorSession()).toEqual({
      settled: false,
      labelSettled: false,
      read: null,
      place: null,
    })
  })

  it('Given the coordinates landed but the city is still being named, should report the naming as unsettled', async () => {
    mocks.resolvePlaceFrom.mockReturnValue(new Promise(() => undefined))
    beginAnchorSession(BARCELONA)
    await flush()

    expect(readAnchorSession()).toMatchObject({ settled: true, labelSettled: false, place: null })
  })

  it('Given the naming finishes without a city, should report it settled so the composer stops waiting', async () => {
    mocks.resolvePlaceFrom.mockResolvedValue(null)
    beginAnchorSession(BARCELONA)
    await flush()

    expect(readAnchorSession()).toMatchObject({ labelSettled: true, place: null })
  })

  it('Given the city is named, should report the naming settled with the city', async () => {
    beginAnchorSession(BARCELONA)
    await flush()

    expect(readAnchorSession()).toMatchObject({ labelSettled: true, place: PALMA })
  })

  it('Given nothing live and nothing saved, should offer no place rather than invent one', () => {
    mocks.readLiveCoords.mockReturnValue(new Promise(() => undefined))
    beginAnchorSession(NO_SAVED_PLACE)

    expect(readAnchorSession().place).toBeNull()
  })

  it('Given a device fix that cannot be named, should name no place rather than claim one', async () => {
    mocks.resolvePlaceFrom.mockResolvedValue(null)
    beginAnchorSession(BARCELONA)
    await flush()

    expect(readAnchorSession().place).toBeNull()
  })

  it.each([
    ['no fix arrived', 'no-fix'],
    ['the read errored', 'error'],
  ] as const)(
    'Given permission is granted but %s, should name no place rather than the saved one',
    async (_, reason) => {
      mocks.readLiveCoords.mockResolvedValue({ status: 'unavailable', reason })
      mocks.resolvePlaceFrom.mockResolvedValue(SAVED_BARCELONA)
      beginAnchorSession(BARCELONA)
      await flush()

      expect(readAnchorSession()).toMatchObject({ settled: true, place: null })
    },
  )

  it("Given permission is granted but no fix arrived, should still hand the saved place to Today's line", async () => {
    mocks.readLiveCoords.mockResolvedValue({ status: 'unavailable', reason: 'no-fix' })
    mocks.resolvePlaceFrom.mockResolvedValue(SAVED_BARCELONA)
    beginAnchorSession(BARCELONA)

    expect(await anchorSessionLabel()).toEqual(SAVED_BARCELONA)
  })

  it('Given permission is granted mid-flow, should name no place while the second read is in flight', async () => {
    mocks.readLiveCoords.mockResolvedValue({
      status: 'unavailable',
      reason: 'permission-not-granted',
    })
    mocks.resolvePlaceFrom.mockResolvedValue(SAVED_BARCELONA)
    beginAnchorSession(BARCELONA)
    await flush()

    mocks.readLiveCoords.mockReturnValue(new Promise(() => undefined))
    refreshAnchorSession()

    expect(readAnchorSession()).toEqual({
      settled: false,
      labelSettled: false,
      read: null,
      place: null,
    })
  })

  it('Given nothing has changed, should hand back the same snapshot so a subscribed view can rest', () => {
    beginAnchorSession(BARCELONA)

    expect(readAnchorSession()).toBe(readAnchorSession())
  })

  it('Given the read settles, should hand back a new snapshot', async () => {
    beginAnchorSession(BARCELONA)
    const settling = readAnchorSession()
    await flush()

    expect(readAnchorSession()).not.toBe(settling)
  })

  it('Given the read settles, should tell subscribers so the composer line can swap', async () => {
    const listener = vi.fn()
    const unsubscribe = subscribeAnchorSession(listener)
    beginAnchorSession(BARCELONA)
    await flush()
    unsubscribe()

    expect(listener).toHaveBeenCalled()
  })

  it('Given permission is granted mid-flow, should read again so the entry can still anchor', async () => {
    mocks.readLiveCoords.mockResolvedValue({
      status: 'unavailable',
      reason: 'permission-not-granted',
    })
    beginAnchorSession(BARCELONA)
    await flush()

    mocks.readLiveCoords.mockResolvedValue(PALMA_FIX)
    refreshAnchorSession()
    await flush()

    expect(await settleAnchorSession(GRACE_MS)).toMatchObject({ weatherLat: 39.57 })
  })

  it('Given the geocode is still running when the flow closes, should still deliver the label it lands on', async () => {
    const label = deferred<ResolvedPlace | null>()
    mocks.resolvePlaceFrom.mockReturnValue(label.promise)
    beginAnchorSession(BARCELONA)
    const pendingLabel = anchorSessionLabel()
    clearAnchorSession()
    label.resolve(PALMA)

    expect(await pendingLabel).toEqual(PALMA)
  })

  it('Given the geocode throws, should resolve to no place rather than reject the save path', async () => {
    mocks.resolvePlaceFrom.mockRejectedValue(new Error('offline'))
    beginAnchorSession(BARCELONA)

    expect(await anchorSessionLabel()).toBeNull()
  })

  it('Given no session was ever begun, should resolve the label to nothing', async () => {
    expect(await anchorSessionLabel()).toBeNull()
  })
})

describe('[anchor session] a fix that lands after the save', () => {
  it('Given the read outlasts the grace, should still hand over the anchor once the fix lands', async () => {
    vi.useFakeTimers()
    const fix = deferred<LiveCoordsRead>()
    mocks.readLiveCoords.mockReturnValue(fix.promise)
    beginAnchorSession(BARCELONA)

    const settling = settleAnchorSession(GRACE_MS)
    await vi.advanceTimersByTimeAsync(GRACE_MS)
    expect(await settling).toBeNull()

    const landing = anchorSessionFix()
    fix.resolve(PALMA_FIX)

    expect(await landing).toMatchObject({ weatherLat: 39.57, weatherLng: 2.64 })
  })

  it('Given the flow closes before the fix lands, should still deliver the anchor to whoever asked', async () => {
    const fix = deferred<LiveCoordsRead>()
    mocks.readLiveCoords.mockReturnValue(fix.promise)
    beginAnchorSession(BARCELONA)
    const landing = anchorSessionFix()
    clearAnchorSession()
    fix.resolve(PALMA_FIX)

    expect(await landing).toMatchObject({ weatherLat: 39.57 })
  })

  it('Given the fix lands seconds after the save, should carry the time it waited in its age', async () => {
    vi.useFakeTimers()
    const fix = deferred<LiveCoordsRead>()
    mocks.readLiveCoords.mockReturnValue(fix.promise)
    beginAnchorSession(BARCELONA)
    const landing = anchorSessionFix()
    fix.resolve({ ...PALMA_FIX, ageMs: 20_000 })

    expect((await landing)?.weatherFixAgeMs).toBeGreaterThanOrEqual(20_000)
  })

  it('Given permission was never granted, should resolve to no anchor', async () => {
    mocks.readLiveCoords.mockResolvedValue({
      status: 'unavailable',
      reason: 'permission-not-granted',
    })
    beginAnchorSession(BARCELONA)

    expect(await anchorSessionFix()).toBeNull()
  })

  it('Given no session was ever begun, should resolve to no anchor', async () => {
    expect(await anchorSessionFix()).toBeNull()
  })
})

describe('[anchor session] the city the entry is written in', () => {
  it('Given the live fix was named during the flow, should hand over that city at once', async () => {
    beginAnchorSession(BARCELONA)
    await flush()

    expect(await settleAnchorPlace(GRACE_MS)).toEqual(PALMA)
  })

  it('Given the naming is still running, should wait for it within the budget', async () => {
    vi.useFakeTimers()
    const named = deferred<ResolvedPlace | null>()
    mocks.resolvePlaceFrom.mockReturnValue(named.promise)
    beginAnchorSession(BARCELONA)

    const settling = settleAnchorPlace(GRACE_MS)
    await vi.advanceTimersByTimeAsync(GRACE_MS - 1)
    named.resolve(PALMA)

    expect(await settling).toEqual(PALMA)
  })

  it('Given the naming outlasts the budget, should give up rather than hold the save', async () => {
    vi.useFakeTimers()
    mocks.resolvePlaceFrom.mockReturnValue(new Promise(() => undefined))
    beginAnchorSession(BARCELONA)

    const settling = settleAnchorPlace(GRACE_MS)
    await vi.advanceTimersByTimeAsync(GRACE_MS)

    expect(await settling).toBeNull()
  })

  it('Given only the saved place is known, should never offer it as the place the entry was written in', async () => {
    mocks.resolvePlaceFrom.mockResolvedValue(SAVED_BARCELONA)
    beginAnchorSession(BARCELONA)
    await flush()

    expect(await settleAnchorPlace(GRACE_MS)).toBeNull()
  })

  it('Given a spent budget, should not wait at all', async () => {
    vi.useFakeTimers()
    mocks.resolvePlaceFrom.mockReturnValue(new Promise(() => undefined))
    beginAnchorSession(BARCELONA)

    const settling = settleAnchorPlace(-200)
    await vi.advanceTimersByTimeAsync(0)

    expect(await settling).toBeNull()
  })

  it('Given no session was ever begun, should resolve to no city', async () => {
    expect(await settleAnchorPlace(GRACE_MS)).toBeNull()
  })
})
