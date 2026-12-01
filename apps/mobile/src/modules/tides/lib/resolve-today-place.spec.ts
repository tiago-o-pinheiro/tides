import { beforeEach, describe, expect, it, vi } from 'vitest'
import { LIVE_ANCHOR_MAX_FIX_AGE_MS } from '@tides/models'
import { type PersistedPlaceLabels } from '../../../core/services/cache'

const mocks = vi.hoisted(() => ({
  reverseGeocodeAsync: vi.fn(),
  readLiveCoords: vi.fn(),
  cacheRead: vi.fn(),
  cacheWrite: vi.fn(),
}))

vi.mock('expo-location', () => ({
  reverseGeocodeAsync: mocks.reverseGeocodeAsync,
}))

vi.mock('./live-coords', () => ({
  readLiveCoords: mocks.readLiveCoords,
}))

vi.mock('../../../core/services/cache', () => ({
  placeLabelCache: {
    read: () => mocks.cacheRead(),
    write: (value: unknown) => mocks.cacheWrite(value),
  },
}))

import {
  PLACE_LABEL_CACHE_LIMIT,
  resolvePlaceFrom,
  type SavedPlace,
} from './resolve-today-place'

const BARCELONA = { latitude: 41.3874, longitude: 2.1686 }
const BADALONA = { latitude: 41.4502, longitude: 2.2472 }
const PALMA = { latitude: 39.5696, longitude: 2.6502 }
const SAO_PAULO = { latitude: -23.5505, longitude: -46.6333 }

const savedBarcelona: SavedPlace = {
  label: 'Barcelona, Spain',
  latitude: BARCELONA.latitude,
  longitude: BARCELONA.longitude,
}

const noSavedPlace: SavedPlace = { label: null, latitude: null, longitude: null }

const TWO_HOURS_MS = 2 * 60 * 60 * 1000

const liveAt = (coords: { latitude: number; longitude: number }, ageMs = 0) =>
  ({ status: 'live', ...coords, ageMs }) as const

const permissionDenied = {
  status: 'unavailable',
  reason: 'permission-not-granted',
} as const

beforeEach(() => {
  mocks.reverseGeocodeAsync.mockReset()
  mocks.reverseGeocodeAsync.mockResolvedValue([{ city: 'Palma', country: 'Spain' }])
  mocks.readLiveCoords.mockReset()
  mocks.readLiveCoords.mockResolvedValue(liveAt(PALMA))
  mocks.cacheRead.mockReset()
  mocks.cacheRead.mockReturnValue(null)
  mocks.cacheWrite.mockReset()
})

describe('[resolvePlaceFrom]', () => {
  it('Given a live fix far from the saved place, should geocode it and report live provenance', async () => {
    const resolved = await resolvePlaceFrom(liveAt(PALMA), savedBarcelona)

    expect(resolved).toEqual({ label: 'Palma', source: 'live', freshness: 'fresh' })
    expect(mocks.reverseGeocodeAsync).toHaveBeenCalledWith(liveAt(PALMA))
  })

  it('Given a live fix next to the snapped profile point, should still name it from the geocoder, never from the profile', async () => {
    mocks.reverseGeocodeAsync.mockResolvedValue([{ city: 'Cornellà de Llobregat' }])
    const snappedBarcelonaProfile: SavedPlace = {
      label: 'Barcelona, Spain',
      latitude: 41.37,
      longitude: 2.16,
    }

    const resolved = await resolvePlaceFrom(
      liveAt({ latitude: 41.3705, longitude: 2.1605 }),
      snappedBarcelonaProfile,
    )

    expect(resolved).toEqual({ label: 'Cornellà de Llobregat', source: 'live', freshness: 'fresh' })
    expect(mocks.reverseGeocodeAsync).toHaveBeenCalledTimes(1)
  })

  it('Given a profile in Cornella and a live fix in Barcelona, should name the fix from the geocoder, never the profile', async () => {
    mocks.reverseGeocodeAsync.mockResolvedValue([{ city: 'Barcelona', country: 'Spain' }])

    const resolved = await resolvePlaceFrom(liveAt({ latitude: 41.39, longitude: 2.19 }), {
      label: 'Cornellà de Llobregat, España',
      latitude: 41.351,
      longitude: 2.088,
    })

    expect(resolved).toEqual({ label: 'Barcelona', source: 'live', freshness: 'fresh' })
    expect(mocks.reverseGeocodeAsync).toHaveBeenCalledTimes(1)
  })

  it("Given a cached label for Cornella's cell, should not return it for a Barcelona fix", async () => {
    mocks.cacheRead.mockReturnValue({
      entries: [{ latitude: 41.35, longitude: 2.09, label: 'Cornellà de Llobregat' }],
    })
    mocks.reverseGeocodeAsync.mockResolvedValue([{ city: 'Barcelona' }])

    const resolved = await resolvePlaceFrom(liveAt({ latitude: 41.39, longitude: 2.19 }), noSavedPlace)

    expect(resolved?.label).toBe('Barcelona')
    const written = mocks.cacheWrite.mock.calls[0]?.[0] as PersistedPlaceLabels
    expect(written.entries.map((entry) => entry.label)).toEqual(['Barcelona', 'Cornellà de Llobregat'])
  })

  it('Given a live fix between grid lines, should geocode the exact fix and never the outbound grid', async () => {
    const exact = { latitude: 41.356312, longitude: 2.074891 }
    mocks.reverseGeocodeAsync.mockResolvedValue([{ city: 'Cornellà de Llobregat' }])

    await resolvePlaceFrom(liveAt(exact), noSavedPlace)

    expect(mocks.reverseGeocodeAsync).toHaveBeenCalledTimes(1)
    expect(mocks.reverseGeocodeAsync.mock.calls[0]?.[0]).toMatchObject(exact)
  })

  it('Given a fix in Barcelona then one in Cornellà a few kilometres away, should name each from its own geocode', async () => {
    const cornella = { latitude: 41.356312, longitude: 2.074891 }
    mocks.reverseGeocodeAsync.mockImplementation(async (coords: { longitude: number }) => [
      { city: coords.longitude < 2.1 ? 'Cornellà de Llobregat' : 'Barcelona' },
    ])
    let stored: PersistedPlaceLabels | null = null
    mocks.cacheRead.mockImplementation(() => stored)
    mocks.cacheWrite.mockImplementation((value: PersistedPlaceLabels) => {
      stored = value
    })

    const inBarcelona = await resolvePlaceFrom(liveAt(BARCELONA), noSavedPlace)
    const inCornella = await resolvePlaceFrom(liveAt(cornella), noSavedPlace)

    expect(inBarcelona?.label).toBe('Barcelona')
    expect(inCornella?.label).toBe('Cornellà de Llobregat')
  })

  it('Given a live fix in an already-geocoded cell, should read the label from cache and never geocode', async () => {
    const cached: PersistedPlaceLabels = {
      entries: [{ ...PALMA, label: 'Palma' }],
    }
    mocks.cacheRead.mockReturnValue(cached)

    const nearby = { latitude: PALMA.latitude + 0.003, longitude: PALMA.longitude }
    const resolved = await resolvePlaceFrom(liveAt(nearby), savedBarcelona)

    expect(resolved).toEqual({ label: 'Palma', source: 'live', freshness: 'fresh' })
    expect(mocks.reverseGeocodeAsync).not.toHaveBeenCalled()
  })

  it('Given a cached label far in another cell, should still geocode', async () => {
    mocks.cacheRead.mockReturnValue({
      entries: [{ ...SAO_PAULO, label: 'São Paulo' }],
    })

    const resolved = await resolvePlaceFrom(liveAt(PALMA), savedBarcelona)

    expect(resolved).toEqual({ label: 'Palma', source: 'live', freshness: 'fresh' })
    expect(mocks.reverseGeocodeAsync).toHaveBeenCalledTimes(1)
  })

  it('Given a fresh geocode, should remember it at reduced precision for the next check-in', async () => {
    await resolvePlaceFrom(
      liveAt({ latitude: 39.569612, longitude: 2.650244 }),
      savedBarcelona,
    )

    expect(mocks.cacheWrite).toHaveBeenCalledWith({
      entries: [{ latitude: 39.57, longitude: 2.65, label: 'Palma' }],
    })
  })

  it('Given a full label cache, should keep the newest labels and drop the oldest', async () => {
    const stale = Array.from({ length: PLACE_LABEL_CACHE_LIMIT }, (_, index) => ({
      latitude: index,
      longitude: 100 + index,
      label: `city-${index}`,
    }))
    mocks.cacheRead.mockReturnValue({ entries: stale })

    await resolvePlaceFrom(liveAt(PALMA), savedBarcelona)

    const written = mocks.cacheWrite.mock.calls[0]?.[0] as PersistedPlaceLabels
    expect(written.entries).toHaveLength(PLACE_LABEL_CACHE_LIMIT)
    expect(written.entries[0]).toEqual({ latitude: 39.57, longitude: 2.65, label: 'Palma' })
    expect(written.entries.at(-1)?.label).toBe(`city-${PLACE_LABEL_CACHE_LIMIT - 2}`)
  })

  it('Given a live fix the geocoder cannot name, should render nothing rather than the saved label', async () => {
    mocks.reverseGeocodeAsync.mockResolvedValue([])

    expect(await resolvePlaceFrom(liveAt(PALMA), savedBarcelona)).toBeNull()
  })

  it('Given a geocoder that throws, should render nothing rather than the saved label', async () => {
    mocks.reverseGeocodeAsync.mockRejectedValue(new Error('no geocoder'))

    expect(await resolvePlaceFrom(liveAt(PALMA), savedBarcelona)).toBeNull()
  })

  it('Given a geocode result without a city, should fall back to the subregion', async () => {
    mocks.reverseGeocodeAsync.mockResolvedValue([
      { city: null, subregion: 'Mallorca', region: 'Balearic Islands' },
    ])

    expect(await resolvePlaceFrom(liveAt(PALMA), savedBarcelona)).toEqual({
      label: 'Mallorca',
      source: 'live',
      freshness: 'fresh',
    })
  })

  it('Given no live fix but a saved label, should report the saved city with saved provenance', async () => {
    expect(await resolvePlaceFrom(permissionDenied, savedBarcelona)).toEqual({
      label: 'Barcelona',
      source: 'saved',
      freshness: 'stale',
    })
    expect(mocks.reverseGeocodeAsync).not.toHaveBeenCalled()
  })

  it('Given saved coordinates but no saved label, should geocode the live fix rather than go silent', async () => {
    const resolved = await resolvePlaceFrom(liveAt(BADALONA), {
      label: null,
      latitude: BARCELONA.latitude,
      longitude: BARCELONA.longitude,
    })

    expect(resolved).toEqual({ label: 'Palma', source: 'live', freshness: 'fresh' })
    expect(mocks.reverseGeocodeAsync).toHaveBeenCalledTimes(1)
  })

  it('Given a saved label but no saved coordinates, should geocode the live fix', async () => {
    const resolved = await resolvePlaceFrom(liveAt(BADALONA), {
      label: 'Barcelona, Spain',
      latitude: null,
      longitude: null,
    })

    expect(resolved).toEqual({ label: 'Palma', source: 'live', freshness: 'fresh' })
    expect(mocks.reverseGeocodeAsync).toHaveBeenCalledTimes(1)
  })

  it('Given neither a live fix nor a saved place, should render nothing', async () => {
    expect(await resolvePlaceFrom(permissionDenied, noSavedPlace)).toBeNull()
  })
})

describe('[resolvePlaceFrom] fix freshness', () => {
  it('Given a fix at the freshness limit, should report it fresh', async () => {
    const resolved = await resolvePlaceFrom(
      liveAt(PALMA, LIVE_ANCHOR_MAX_FIX_AGE_MS),
      savedBarcelona,
    )

    expect(resolved?.freshness).toBe('fresh')
  })

  it('Given a fix one millisecond past the limit, should report it stale', async () => {
    const resolved = await resolvePlaceFrom(
      liveAt(PALMA, LIVE_ANCHOR_MAX_FIX_AGE_MS + 1),
      savedBarcelona,
    )

    expect(resolved?.freshness).toBe('stale')
  })

  it('Given a two-hour-old reserve fix, should name the place it came from and report it stale', async () => {
    const resolved = await resolvePlaceFrom(liveAt(PALMA, TWO_HOURS_MS), savedBarcelona)

    expect(resolved).toEqual({ label: 'Palma', source: 'live', freshness: 'stale' })
  })

  it('Given no live fix at all, should report the saved place stale so it stays correctable', async () => {
    const resolved = await resolvePlaceFrom(permissionDenied, savedBarcelona)

    expect(resolved?.freshness).toBe('stale')
  })
})
