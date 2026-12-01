import { FormatRegistry } from '@sinclair/typebox'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { LIVE_ANCHOR_MAX_FIX_AGE_MS } from '@tides/models'

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/
FormatRegistry.Set('date-time', (value) => ISO_DATE_TIME.test(value))

const { moodEntryGetUniqueSpy, moodEntryUpdateSpy, getCachedWeatherSnapshotSpy } = vi.hoisted(
  () => ({
    moodEntryGetUniqueSpy: vi.fn(),
    moodEntryUpdateSpy: vi.fn(),
    getCachedWeatherSnapshotSpy: vi.fn(),
  }),
)

vi.mock('../../insights/use-cases/release-quoted-echoes.use-case', () => ({
  ReleaseQuotedEchoesUseCase: class {
    execute = async () => 0
  },
}))

vi.mock('../repositories/mood-entry.repository', () => ({
  MoodEntryInclude: { weatherSnapshot: true },
  MoodEntryRepository: class {
    getUnique = moodEntryGetUniqueSpy
    update = moodEntryUpdateSpy
  },
}))

vi.mock('../../auth/repositories/user.repository', () => ({
  UserRepository: class {
    getUnique = async () => ({ aiReflectionsEnabled: true })
  },
}))

vi.mock('../../../services/weather/weather-cache', () => ({
  getCachedWeatherSnapshot: getCachedWeatherSnapshotSpy,
}))

import { UpdateMoodEntryUseCase } from './update-mood-entry.use-case'

const NOW = new Date('2026-08-03T18:00:00.000Z')
const CAPTURED_AT = new Date('2026-08-03T09:00:00.000Z')

const DAY_RANGE = {
  from: '2026-08-03T00:00:00.000Z',
  to: '2026-08-04T00:00:00.000Z',
}

const PALMA = { weatherLat: 39.5696, weatherLng: 2.6502 }

const TWO_HOURS_MS = 2 * 60 * 60 * 1000

const PALMA_WEATHER = {
  temperatureC: 31.2,
  apparentTemperatureC: 33,
  weatherCode: 0,
  cloudCoverPct: 5,
  precipitationMm: 0,
  humidityPct: 48,
  pressureHpa: 1016,
  windSpeedMs: 2,
  isDay: true,
  uvIndexMax: 8,
  sunriseAt: null,
  sunsetAt: null,
  utcOffsetSeconds: 7200,
}

const BARCELONA_SNAPSHOT = {
  id: 'weather-1',
  moodEntryId: 'entry-1',
  temperatureC: 29.7,
  isReplayFetched: false,
  isLiveAnchored: false,
}

const entryRow = (overrides: Record<string, unknown> = {}) => ({
  id: 'entry-1',
  userId: 'user-1',
  intensity: 3,
  moodSlot: 1,
  descriptor: 'sereno',
  reflection: 'a quiet afternoon',
  capturedAt: CAPTURED_AT,
  localDayKey: '2026-08-03',
  moonPhase: null,
  moonSign: 'pisces',
  astroSnapshot: null,
  safetyFlag: false,
  createdAt: CAPTURED_AT,
  updatedAt: CAPTURED_AT,
  weatherSnapshot: BARCELONA_SNAPSHOT,
  ...overrides,
})

const PLACE = { placeLabel: ' Palma ', placeLat: 39.56961, placeLng: 2.65019 }
const LIVE_SNAPSHOT = { ...BARCELONA_SNAPSHOT, isLiveAnchored: true }

const updateData = () =>
  (moodEntryUpdateSpy.mock.calls[0]?.[0] as { data: Record<string, unknown> }).data

const run = (payload: Record<string, unknown>): Promise<unknown> =>
  new UpdateMoodEntryUseCase().execute('user-1', 'entry-1', payload, DAY_RANGE)

describe('[UpdateMoodEntryUseCase] late place on a live-anchored entry', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(NOW)
    moodEntryGetUniqueSpy
      .mockReset()
      .mockResolvedValue(entryRow({ weatherSnapshot: LIVE_SNAPSHOT, placeLabel: null }))
    moodEntryUpdateSpy.mockReset().mockImplementation(async () => entryRow({ weatherSnapshot: null }))
    getCachedWeatherSnapshotSpy.mockReset().mockResolvedValue(PALMA_WEATHER)
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given a live-anchored entry with no place, should store the trimmed label and rounded coordinates only', async () => {
    await run(PLACE)

    expect(updateData()).toEqual({ placeLabel: 'Palma', placeLat: 39.57, placeLng: 2.64 })
    expect(getCachedWeatherSnapshotSpy).not.toHaveBeenCalled()
  })

  it('Given the entry already has a place, should refuse to overwrite it', async () => {
    moodEntryGetUniqueSpy.mockResolvedValue(
      entryRow({ weatherSnapshot: LIVE_SNAPSHOT, placeLabel: 'Madrid' }),
    )

    await expect(run(PLACE)).rejects.toMatchObject({ code: 'PLACE_NOT_COMPLETABLE' })
    expect(moodEntryUpdateSpy).not.toHaveBeenCalled()
  })

  it('Given an entry that is not live-anchored, should refuse a place', async () => {
    moodEntryGetUniqueSpy.mockResolvedValue(entryRow({ placeLabel: null }))

    await expect(run(PLACE)).rejects.toMatchObject({ code: 'PLACE_NOT_COMPLETABLE' })
    expect(moodEntryUpdateSpy).not.toHaveBeenCalled()
  })

  it('Given a previous-day entry, should keep it locked', async () => {
    moodEntryGetUniqueSpy.mockResolvedValue(
      entryRow({
        capturedAt: new Date('2026-08-02T09:00:00.000Z'),
        weatherSnapshot: LIVE_SNAPSHOT,
        placeLabel: null,
      }),
    )

    await expect(run(PLACE)).rejects.toMatchObject({ code: 'PAST_ENTRY_LOCKED' })
  })

  it('Given out-of-bounds place coordinates, should be rejected by the input schema', async () => {
    await expect(run({ ...PLACE, placeLat: 91 })).rejects.toThrow()
    expect(moodEntryUpdateSpy).not.toHaveBeenCalled()
  })

  it('Given a label with no coordinates (the shipped request shape), should still be an empty update', async () => {
    await expect(run({ placeLabel: 'Palma' })).rejects.toMatchObject({ code: 'EMPTY_UPDATE' })
  })

  it('Given a shipped coordinate re-anchor on a live-anchored entry, should still answer ANCHOR_LOCKED', async () => {
    await expect(run({ weatherLat: 39.5696, weatherLng: 2.6502 })).rejects.toMatchObject({
      code: 'ANCHOR_LOCKED',
    })
  })

  it('Given a place sent alongside a text edit, should keep the shipped behaviour and ignore the place', async () => {
    await run({ ...PLACE, intensity: 4 })

    expect(updateData()).toEqual({ intensity: 4 })
  })
})
