import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Models } from '@tides/models'
import type { WeatherAnchor } from '../lib/live-coords'
import type { ResolvedPlace } from '../lib/place-label'

const mocks = vi.hoisted(() => ({
  patch: vi.fn(),
  profile: null as Partial<Models.User> | null,
  outboxItems: [] as unknown[],
  updateById: vi.fn(),
  patchMeOptimistic: vi.fn(),
  applyUpdatedEntry: vi.fn(),
}))

vi.mock('../../../core/services/auth', () => ({
  apiClient: { patch: (...args: unknown[]) => mocks.patch(...args) },
  authStore: { getState: () => ({ user: mocks.profile }) },
}))

vi.mock('../../../core/services/outbox', () => ({
  outboxStore: {
    all: () => mocks.outboxItems,
    updateById: (...args: unknown[]) => mocks.updateById(...args),
  },
  patchMeOptimistic: (...args: unknown[]) => mocks.patchMeOptimistic(...args),
}))

vi.mock('./use-update-entry', () => ({
  applyUpdatedEntry: (...args: unknown[]) => mocks.applyUpdatedEntry(...args),
}))

vi.mock('./use-local-day-range', () => ({
  getLocalDayRange: () => ({
    from: '2026-10-09T00:00:00.000Z',
    to: '2026-10-10T00:00:00.000Z',
  }),
}))

import { followSessionFix, type SavedEntryRef, type SessionFix } from './follow-session-fix'

const BARCELONA_PROFILE: Partial<Models.User> = {
  id: 'user-1',
  locationLabel: 'Barcelona, Spain',
  locationLat: 41.3874,
  locationLng: 2.1686,
}

const PALMA_ANCHOR: WeatherAnchor = {
  weatherLat: 39.5696,
  weatherLng: 2.6502,
  weatherFixAgeMs: 4_000,
}

const PALMA_ON_THE_GRID = { weatherLat: 39.57, weatherLng: 2.64, weatherFixAgeMs: 4_000 }

const GRACIA_ANCHOR: WeatherAnchor = {
  weatherLat: 41.4036,
  weatherLng: 2.1564,
  weatherFixAgeMs: 4_000,
}

const PALMA: ResolvedPlace = { label: 'Palma', source: 'live', freshness: 'fresh' }
const LIVE_BARCELONA: ResolvedPlace = {
  label: 'Barcelona',
  source: 'live',
  freshness: 'fresh',
}

const CREATED: SavedEntryRef = { kind: 'created', entryId: 'entry-1' }
const QUEUED: SavedEntryRef = { kind: 'queued', outboxId: 'outbox:1' }

const QUEUED_CREATE = {
  id: 'outbox:1',
  userId: 'user-1',
  kind: 'mood-create',
  clientEntryId: 'pending:1',
  payload: {
    intensity: 3,
    descriptor: 'sereno',
    reflection: 'a quiet day',
    capturedAt: '2026-10-09T09:00:00.000Z',
    moonPhase: null,
  },
  params: { from: '2026-10-09T00:00:00.000Z', to: '2026-10-10T00:00:00.000Z' },
  createdAt: '2026-10-09T09:00:00.000Z',
}

const REANCHORED_ENTRY = { id: 'entry-1', weather: { temperatureC: 24 } }

const CAPTURED_AT = '2026-10-09T09:00:00.000Z'
const PALMA_WRITTEN = { placeLabel: 'Palma', lightBucket: 'full-light' } as const

const landed = (
  anchor: WeatherAnchor | null,
  place: ResolvedPlace | null,
): SessionFix => ({ anchor: Promise.resolve(anchor), place: Promise.resolve(place) })

const deferred = <T>() => {
  let resolve!: (value: T) => void
  const promise = new Promise<T>((r) => {
    resolve = r
  })
  return { promise, resolve }
}

const flush = async (): Promise<void> => {
  for (let tick = 0; tick < 10; tick += 1) await Promise.resolve()
}

beforeEach(() => {
  mocks.patch.mockReset()
  mocks.patch.mockResolvedValue(REANCHORED_ENTRY)
  mocks.profile = { ...BARCELONA_PROFILE }
  mocks.outboxItems = []
  mocks.updateById.mockReset()
  mocks.patchMeOptimistic.mockReset()
  mocks.patchMeOptimistic.mockResolvedValue({ status: 'ok' })
  mocks.applyUpdatedEntry.mockReset()
})

describe('[followSessionFix] a fix that lands after the save', () => {
  it('Given the entry was saved unanchored and a fix lands later, should re-anchor the saved entry to it', async () => {
    const fix = deferred<WeatherAnchor | null>()
    followSessionFix({
      saved: CREATED,
      anchoredAtSave: false, placedAtSave: false, capturedAt: CAPTURED_AT,
      fix: { anchor: fix.promise, place: Promise.resolve(PALMA) },
    })
    await flush()
    expect(mocks.patch).not.toHaveBeenCalled()

    fix.resolve(PALMA_ANCHOR)
    await flush()

    expect(mocks.patch).toHaveBeenCalledWith('/mood-entries/entry-1', { ...PALMA_ON_THE_GRID, ...PALMA_WRITTEN }, {
      params: { from: '2026-10-09T00:00:00.000Z', to: '2026-10-10T00:00:00.000Z' },
    })
  })

  it('Given the re-anchor returns, should write the re-anchored entry into the caches', async () => {
    followSessionFix({ saved: CREATED, anchoredAtSave: false, placedAtSave: false, capturedAt: CAPTURED_AT, fix: landed(PALMA_ANCHOR, PALMA) })
    await flush()

    expect(mocks.applyUpdatedEntry).toHaveBeenCalledWith(REANCHORED_ENTRY)
  })

  it('Given the entry was already anchored at save, should not re-anchor it', async () => {
    followSessionFix({ saved: CREATED, anchoredAtSave: true, placedAtSave: true, capturedAt: CAPTURED_AT, fix: landed(PALMA_ANCHOR, PALMA) })
    await flush()

    expect(mocks.patch).not.toHaveBeenCalled()
  })

  it('Given the re-anchor fails, should stay silent and still let the profile follow', async () => {
    mocks.patch.mockRejectedValue({ code: 'WEATHER_UNAVAILABLE' })

    followSessionFix({ saved: CREATED, anchoredAtSave: false, placedAtSave: false, capturedAt: CAPTURED_AT, fix: landed(PALMA_ANCHOR, PALMA) })
    await flush()

    expect(mocks.applyUpdatedEntry).not.toHaveBeenCalled()
    expect(mocks.patchMeOptimistic).toHaveBeenCalledTimes(1)
  })

  it('Given the save was queued offline and is still waiting, should fold the fix into the queued create rather than touch a pending id', async () => {
    mocks.outboxItems = [QUEUED_CREATE]

    followSessionFix({ saved: QUEUED, anchoredAtSave: false, placedAtSave: false, capturedAt: CAPTURED_AT, fix: landed(PALMA_ANCHOR, PALMA) })
    await flush()

    expect(mocks.patch).not.toHaveBeenCalled()
    expect(mocks.updateById).toHaveBeenCalledWith('outbox:1', {
      payload: { ...QUEUED_CREATE.payload, ...PALMA_ON_THE_GRID, ...PALMA_WRITTEN },
    })
  })

  it('Given the queued create already went out, should leave it alone', async () => {
    mocks.outboxItems = []

    followSessionFix({ saved: QUEUED, anchoredAtSave: false, placedAtSave: false, capturedAt: CAPTURED_AT, fix: landed(PALMA_ANCHOR, PALMA) })
    await flush()

    expect(mocks.updateById).not.toHaveBeenCalled()
    expect(mocks.patch).not.toHaveBeenCalled()
  })

  it('Given the queued create was already anchored at save, should not rewrite it', async () => {
    mocks.outboxItems = [QUEUED_CREATE]

    followSessionFix({ saved: QUEUED, anchoredAtSave: true, placedAtSave: true, capturedAt: CAPTURED_AT, fix: landed(PALMA_ANCHOR, PALMA) })
    await flush()

    expect(mocks.updateById).not.toHaveBeenCalled()
  })
})

describe('[followSessionFix] a late fix also carries the light and the place the entry was written in', () => {
  it('Given an entry written after dark and a fix that lands later, should read the light at the moment of writing', async () => {
    followSessionFix({
      saved: CREATED,
      anchoredAtSave: false, placedAtSave: false,
      capturedAt: '2026-10-09T21:30:00.000Z',
      fix: landed(PALMA_ANCHOR, PALMA),
    })
    await flush()

    expect(mocks.patch.mock.calls[0]?.[1]).toMatchObject({ lightBucket: 'dark', placeLabel: 'Palma' })
  })

  it('Given the late fix could only be named after the saved place, should carry the light but claim no city', async () => {
    followSessionFix({
      saved: CREATED,
      anchoredAtSave: false, placedAtSave: false,
      capturedAt: CAPTURED_AT,
      fix: landed(PALMA_ANCHOR, { label: 'Barcelona', source: 'saved', freshness: 'stale' }),
    })
    await flush()

    const payload = mocks.patch.mock.calls[0]?.[1] as Record<string, unknown>
    expect(payload.lightBucket).toBe('full-light')
    expect(payload).not.toHaveProperty('placeLabel')
  })

  it('Given the late fix could not be named at all, should carry the light but claim no city', async () => {
    followSessionFix({ saved: CREATED, anchoredAtSave: false, placedAtSave: false, capturedAt: CAPTURED_AT, fix: landed(PALMA_ANCHOR, null) })
    await flush()

    expect(mocks.patch.mock.calls[0]?.[1]).not.toHaveProperty('placeLabel')
  })
})

describe('[followSessionFix] a place that resolves after an on-time fix', () => {
  it('Given the entry was anchored without a place and the city resolves late, should send the label with the fix coordinates', async () => {
    followSessionFix({ saved: CREATED, anchoredAtSave: true, placedAtSave: false, capturedAt: CAPTURED_AT, fix: landed(PALMA_ANCHOR, PALMA) })
    await flush()

    expect(mocks.patch).toHaveBeenCalledWith(
      '/mood-entries/entry-1',
      { placeLabel: 'Palma', placeLat: 39.57, placeLng: 2.64 },
      { params: { from: '2026-10-09T00:00:00.000Z', to: '2026-10-10T00:00:00.000Z' } },
    )
    expect(mocks.applyUpdatedEntry).toHaveBeenCalledWith(REANCHORED_ENTRY)
  })

  it('Given the entry already carried its place, should not send it again', async () => {
    followSessionFix({ saved: CREATED, anchoredAtSave: true, placedAtSave: true, capturedAt: CAPTURED_AT, fix: landed(PALMA_ANCHOR, PALMA) })
    await flush()

    expect(mocks.patch).not.toHaveBeenCalled()
  })

  it('Given the late place is only the saved city, should claim no place for the entry', async () => {
    followSessionFix({
      saved: CREATED,
      anchoredAtSave: true,
      placedAtSave: false,
      capturedAt: CAPTURED_AT,
      fix: landed(PALMA_ANCHOR, { label: 'Barcelona', source: 'saved', freshness: 'stale' }),
    })
    await flush()

    expect(mocks.patch).not.toHaveBeenCalled()
  })

  it('Given the place update is refused, should stay silent', async () => {
    mocks.patch.mockRejectedValue({ code: 'PLACE_NOT_COMPLETABLE' })

    followSessionFix({ saved: CREATED, anchoredAtSave: true, placedAtSave: false, capturedAt: CAPTURED_AT, fix: landed(PALMA_ANCHOR, PALMA) })
    await flush()

    expect(mocks.applyUpdatedEntry).not.toHaveBeenCalled()
  })

  it('Given the save is still queued, should fold only the label into the queued create', async () => {
    mocks.outboxItems = [QUEUED_CREATE]

    followSessionFix({ saved: QUEUED, anchoredAtSave: true, placedAtSave: false, capturedAt: CAPTURED_AT, fix: landed(PALMA_ANCHOR, PALMA) })
    await flush()

    expect(mocks.patch).not.toHaveBeenCalled()
    expect(mocks.updateById).toHaveBeenCalledWith('outbox:1', {
      payload: { ...QUEUED_CREATE.payload, placeLabel: 'Palma' },
    })
  })
})

describe('[followSessionFix] the live place becomes the profile place', () => {
  it('Given a live place in another city, should save it as the profile location', async () => {
    followSessionFix({ saved: CREATED, anchoredAtSave: true, placedAtSave: true, capturedAt: CAPTURED_AT, fix: landed(PALMA_ANCHOR, PALMA) })
    await flush()

    expect(mocks.patchMeOptimistic).toHaveBeenCalledWith({
      locationLabel: 'Palma',
      locationLat: PALMA_ANCHOR.weatherLat,
      locationLng: PALMA_ANCHOR.weatherLng,
    })
  })

  it("Given a live place in the profile's own city, should leave the profile untouched", async () => {
    followSessionFix({
      saved: CREATED,
      anchoredAtSave: true, placedAtSave: true, capturedAt: CAPTURED_AT,
      fix: landed(GRACIA_ANCHOR, LIVE_BARCELONA),
    })
    await flush()

    expect(mocks.patchMeOptimistic).not.toHaveBeenCalled()
  })

  it('Given a live place that shares the city name but lies far from the profile, should still move the profile', async () => {
    followSessionFix({
      saved: CREATED,
      anchoredAtSave: true, placedAtSave: true, capturedAt: CAPTURED_AT,
      fix: landed(PALMA_ANCHOR, { ...PALMA, label: 'Barcelona' }),
    })
    await flush()

    expect(mocks.patchMeOptimistic).toHaveBeenCalledTimes(1)
  })

  it('Given a profile in Cornella and a live place in Barcelona, should move the profile to Barcelona', async () => {
    mocks.profile = {
      ...BARCELONA_PROFILE,
      locationLabel: 'Cornellà de Llobregat, España',
      locationLat: 41.351,
      locationLng: 2.088,
    }
    const barcelonaAnchor: WeatherAnchor = { weatherLat: 41.39, weatherLng: 2.19, weatherFixAgeMs: 4_000 }

    followSessionFix({
      saved: CREATED,
      anchoredAtSave: true, placedAtSave: true, capturedAt: CAPTURED_AT,
      fix: landed(barcelonaAnchor, LIVE_BARCELONA),
    })
    await flush()

    expect(mocks.patchMeOptimistic).toHaveBeenCalledWith({
      locationLabel: 'Barcelona',
      locationLat: 41.39,
      locationLng: 2.19,
    })
  })

  it('Given two fixes 300 m apart in Barcelona after the profile moved there, should patch at most once', async () => {
    mocks.profile = {
      ...BARCELONA_PROFILE,
      locationLabel: 'Cornellà de Llobregat, España',
      locationLat: 41.351,
      locationLng: 2.088,
    }
    mocks.patchMeOptimistic.mockImplementation((patch: Partial<Models.User>) => {
      mocks.profile = { ...mocks.profile, ...patch }
    })
    const first: WeatherAnchor = { weatherLat: 41.39, weatherLng: 2.19, weatherFixAgeMs: 4_000 }
    const second: WeatherAnchor = { weatherLat: 41.3927, weatherLng: 2.19, weatherFixAgeMs: 4_000 }

    for (const anchor of [first, second]) {
      followSessionFix({
        saved: CREATED,
        anchoredAtSave: true, placedAtSave: true, capturedAt: CAPTURED_AT,
        fix: landed(anchor, LIVE_BARCELONA),
      })
      await flush()
    }

    expect(mocks.patchMeOptimistic).toHaveBeenCalledTimes(1)
  })

  it('Given a profile with a typed place but no coordinates, should give it the live one', async () => {
    mocks.profile = { ...BARCELONA_PROFILE, locationLat: null, locationLng: null }

    followSessionFix({
      saved: CREATED,
      anchoredAtSave: true, placedAtSave: true, capturedAt: CAPTURED_AT,
      fix: landed(GRACIA_ANCHOR, LIVE_BARCELONA),
    })
    await flush()

    expect(mocks.patchMeOptimistic).toHaveBeenCalledTimes(1)
  })

  it('Given a profile with no place at all, should give it the live one', async () => {
    mocks.profile = { id: 'user-1', locationLabel: null, locationLat: null, locationLng: null }

    followSessionFix({ saved: CREATED, anchoredAtSave: true, placedAtSave: true, capturedAt: CAPTURED_AT, fix: landed(PALMA_ANCHOR, PALMA) })
    await flush()

    expect(mocks.patchMeOptimistic).toHaveBeenCalledTimes(1)
  })

  it('Given the live fix could not be named, should leave the profile untouched rather than store a bare coordinate', async () => {
    followSessionFix({ saved: CREATED, anchoredAtSave: true, placedAtSave: true, capturedAt: CAPTURED_AT, fix: landed(PALMA_ANCHOR, null) })
    await flush()

    expect(mocks.patchMeOptimistic).not.toHaveBeenCalled()
  })

  it('Given the session only offered the saved place, should not write it back to the profile', async () => {
    followSessionFix({
      saved: CREATED,
      anchoredAtSave: true, placedAtSave: true, capturedAt: CAPTURED_AT,
      fix: landed(PALMA_ANCHOR, { label: 'Barcelona', source: 'saved', freshness: 'stale' }),
    })
    await flush()

    expect(mocks.patchMeOptimistic).not.toHaveBeenCalled()
  })

  it('Given a late fix in a new place, should both re-anchor the entry and move the profile', async () => {
    followSessionFix({ saved: CREATED, anchoredAtSave: false, placedAtSave: false, capturedAt: CAPTURED_AT, fix: landed(PALMA_ANCHOR, PALMA) })
    await flush()

    expect(mocks.patch).toHaveBeenCalledTimes(1)
    expect(mocks.patchMeOptimistic).toHaveBeenCalledTimes(1)
  })

  it('Given the save was queued offline, should still hand the profile change to the outbox-aware patch', async () => {
    mocks.outboxItems = [QUEUED_CREATE]

    followSessionFix({ saved: QUEUED, anchoredAtSave: true, placedAtSave: true, capturedAt: CAPTURED_AT, fix: landed(PALMA_ANCHOR, PALMA) })
    await flush()

    expect(mocks.patchMeOptimistic).toHaveBeenCalledTimes(1)
  })

  it('Given nobody is signed in any more, should not patch a profile', async () => {
    mocks.profile = null

    followSessionFix({ saved: CREATED, anchoredAtSave: true, placedAtSave: true, capturedAt: CAPTURED_AT, fix: landed(PALMA_ANCHOR, PALMA) })
    await flush()

    expect(mocks.patchMeOptimistic).not.toHaveBeenCalled()
  })
})

describe('[followSessionFix] without location permission', () => {
  it('Given no fix ever lands, should neither re-anchor the entry nor touch the profile', async () => {
    followSessionFix({
      saved: CREATED,
      anchoredAtSave: false, placedAtSave: false, capturedAt: CAPTURED_AT,
      fix: landed(null, { label: 'Barcelona', source: 'saved', freshness: 'stale' }),
    })
    await flush()

    expect(mocks.patch).not.toHaveBeenCalled()
    expect(mocks.updateById).not.toHaveBeenCalled()
    expect(mocks.patchMeOptimistic).not.toHaveBeenCalled()
  })

  it('Given no fix lands for a queued save, should leave the queued create untouched', async () => {
    mocks.outboxItems = [QUEUED_CREATE]

    followSessionFix({ saved: QUEUED, anchoredAtSave: false, placedAtSave: false, capturedAt: CAPTURED_AT, fix: landed(null, null) })
    await flush()

    expect(mocks.updateById).not.toHaveBeenCalled()
  })
})
