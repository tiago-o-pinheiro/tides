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

const updateData = () =>
  (moodEntryUpdateSpy.mock.calls[0]?.[0] as { data: Record<string, unknown> }).data

const upsertedSnapshot = () => {
  const weatherSnapshot = updateData()['weatherSnapshot'] as {
    upsert: { create: Record<string, unknown>; update: Record<string, unknown> }
  }
  return weatherSnapshot.upsert
}

const run = (
  payload: Record<string, unknown>,
  userId = 'user-1',
): Promise<unknown> =>
  new UpdateMoodEntryUseCase().execute(userId, 'entry-1', payload, DAY_RANGE)

describe('[UpdateMoodEntryUseCase] same-day re-anchor', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(NOW)
    moodEntryGetUniqueSpy.mockReset().mockResolvedValue(entryRow())
    moodEntryUpdateSpy
      .mockReset()
      .mockImplementation(async () => entryRow({ weatherSnapshot: null }))
    getCachedWeatherSnapshotSpy.mockReset().mockResolvedValue(PALMA_WEATHER)
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it("Given today's entry is anchored to the saved place, should re-fetch the weather from the supplied coordinates", async () => {
    await run(PALMA)

    expect(getCachedWeatherSnapshotSpy).toHaveBeenCalledTimes(1)
    expect(getCachedWeatherSnapshotSpy.mock.calls[0]?.slice(0, 2)).toEqual([
      39.57, 2.64,
    ])
  })

  it("Given today's entry is anchored to the saved place, should replace the stored snapshot with the new reading", async () => {
    await run(PALMA)

    const { create, update } = upsertedSnapshot()
    expect(create).toMatchObject({ temperatureC: 31.2, weatherCode: 0 })
    expect(update).toMatchObject({ temperatureC: 31.2, weatherCode: 0 })
  })

  it('Given the entry is re-anchored to a fresh fix, should mark the new snapshot as live-anchored', async () => {
    await run({ ...PALMA, weatherFixAgeMs: 0 })

    expect(upsertedSnapshot().create).toMatchObject({ isLiveAnchored: true })
    expect(upsertedSnapshot().update).toMatchObject({ isLiveAnchored: true })
  })

  it('Given the entry is re-anchored to a fix at the freshness limit, should still mark it live-anchored', async () => {
    await run({ ...PALMA, weatherFixAgeMs: LIVE_ANCHOR_MAX_FIX_AGE_MS })

    expect(upsertedSnapshot().update).toMatchObject({ isLiveAnchored: true })
  })

  it('Given the re-anchor lands on a two-hour-old reserve fix, should move the weather there without locking the entry', async () => {
    await run({ ...PALMA, weatherFixAgeMs: TWO_HOURS_MS })

    expect(getCachedWeatherSnapshotSpy.mock.calls[0]?.slice(0, 2)).toEqual([
      39.57, 2.64,
    ])
    expect(upsertedSnapshot().create).toMatchObject({ isLiveAnchored: false })
    expect(upsertedSnapshot().update).toMatchObject({ isLiveAnchored: false })
  })

  it('Given a re-anchor from a client that sends no fix age, should not lock the entry', async () => {
    await run(PALMA)

    expect(upsertedSnapshot().update).toMatchObject({ isLiveAnchored: false })
  })

  it('Given an entry left re-anchorable by a stale fix, should accept a second re-anchor', async () => {
    moodEntryGetUniqueSpy.mockResolvedValue(
      entryRow({ weatherSnapshot: { ...BARCELONA_SNAPSHOT, isLiveAnchored: false } }),
    )

    await run({ ...PALMA, weatherFixAgeMs: 0 })

    expect(upsertedSnapshot().update).toMatchObject({ isLiveAnchored: true })
  })

  it('Given the entry was captured more than three hours ago, should flag the replacement as fetched after capture', async () => {
    await run(PALMA)

    expect(upsertedSnapshot().update).toMatchObject({ isReplayFetched: true })
  })

  it('Given the entry was captured minutes ago, should not flag the replacement as fetched after capture', async () => {
    moodEntryGetUniqueSpy.mockResolvedValue(
      entryRow({ capturedAt: new Date(NOW.getTime() - 5 * 60 * 1000) }),
    )

    await run(PALMA)

    expect(upsertedSnapshot().update).toMatchObject({ isReplayFetched: false })
  })

  it('Given the entry is already anchored to a live fix, should refuse to re-anchor it', async () => {
    moodEntryGetUniqueSpy.mockResolvedValue(
      entryRow({ weatherSnapshot: { ...BARCELONA_SNAPSHOT, isLiveAnchored: true } }),
    )

    await expect(run(PALMA)).rejects.toMatchObject({ code: 'ANCHOR_LOCKED' })
    expect(getCachedWeatherSnapshotSpy).not.toHaveBeenCalled()
    expect(moodEntryUpdateSpy).not.toHaveBeenCalled()
  })

  it('Given the entry belongs to a previous day, should refuse to re-anchor it', async () => {
    moodEntryGetUniqueSpy.mockResolvedValue(
      entryRow({ capturedAt: new Date('2026-08-02T09:00:00.000Z') }),
    )

    await expect(run(PALMA)).rejects.toMatchObject({ code: 'PAST_ENTRY_LOCKED' })
    expect(getCachedWeatherSnapshotSpy).not.toHaveBeenCalled()
    expect(moodEntryUpdateSpy).not.toHaveBeenCalled()
  })

  it("Given the caller's local day has already passed, should refuse to re-anchor it", async () => {
    vi.setSystemTime(new Date('2026-08-04T09:00:00.000Z'))

    await expect(run(PALMA)).rejects.toMatchObject({ code: 'PAST_ENTRY_LOCKED' })
    expect(getCachedWeatherSnapshotSpy).not.toHaveBeenCalled()
    expect(moodEntryUpdateSpy).not.toHaveBeenCalled()
  })

  it('Given the entry belongs to another user, should refuse to re-anchor it', async () => {
    await expect(run(PALMA, 'user-2')).rejects.toMatchObject({ code: 'NOT_FOUND' })
    expect(getCachedWeatherSnapshotSpy).not.toHaveBeenCalled()
    expect(moodEntryUpdateSpy).not.toHaveBeenCalled()
  })

  it('Given the weather fetch fails, should leave the stored snapshot untouched', async () => {
    getCachedWeatherSnapshotSpy.mockResolvedValue(null)

    await expect(run(PALMA)).rejects.toMatchObject({ code: 'WEATHER_UNAVAILABLE' })
    expect(moodEntryUpdateSpy).not.toHaveBeenCalled()
  })

  it('Given a fix age with no coordinates, should treat the payload as empty', async () => {
    await expect(run({ weatherFixAgeMs: 0 })).rejects.toMatchObject({
      code: 'EMPTY_UPDATE',
    })
    expect(getCachedWeatherSnapshotSpy).not.toHaveBeenCalled()
    expect(moodEntryUpdateSpy).not.toHaveBeenCalled()
  })

  it('Given only one of the two coordinates is supplied, should treat the payload as empty', async () => {
    await expect(run({ weatherLat: 39.5696 })).rejects.toMatchObject({
      code: 'EMPTY_UPDATE',
    })
    expect(getCachedWeatherSnapshotSpy).not.toHaveBeenCalled()
    expect(moodEntryUpdateSpy).not.toHaveBeenCalled()
  })

  it('Given a re-anchor, should never touch the entry capture time or its sky', async () => {
    await run(PALMA)

    const data = updateData()
    expect(data).not.toHaveProperty('capturedAt')
    expect(data).not.toHaveProperty('moonPhase')
    expect(data).not.toHaveProperty('moonSign')
    expect(data).not.toHaveProperty('astroSnapshot')
    expect(data).not.toHaveProperty('localDayKey')
  })

  it('Given a re-anchor with no mood fields, should never touch the mood the user recorded', async () => {
    await run(PALMA)

    const data = updateData()
    expect(data).not.toHaveProperty('intensity')
    expect(data).not.toHaveProperty('descriptor')
    expect(data).not.toHaveProperty('reflection')
    expect(data).not.toHaveProperty('moodSlot')
  })
})

describe('[UpdateMoodEntryUseCase] payloads from clients that never send coordinates', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(NOW)
    moodEntryGetUniqueSpy.mockReset().mockResolvedValue(entryRow())
    moodEntryUpdateSpy
      .mockReset()
      .mockImplementation(async () => entryRow({ weatherSnapshot: null }))
    getCachedWeatherSnapshotSpy.mockReset().mockResolvedValue(PALMA_WEATHER)
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given a mood edit without coordinates, should edit the mood and leave the weather alone', async () => {
    await run({ intensity: 4, descriptor: 'inquieto', reflection: 'restless now' })

    expect(getCachedWeatherSnapshotSpy).not.toHaveBeenCalled()
    const data = updateData()
    expect(data).toMatchObject({
      intensity: 4,
      descriptor: 'inquieto',
      reflection: 'restless now',
    })
    expect(data).not.toHaveProperty('weatherSnapshot')
  })

  it('Given an empty payload, should still refuse the update', async () => {
    await expect(run({})).rejects.toMatchObject({ code: 'EMPTY_UPDATE' })
    expect(moodEntryUpdateSpy).not.toHaveBeenCalled()
  })
})

describe('[UpdateMoodEntryUseCase] a late fix carries the light and the place it was written in', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(NOW)
    moodEntryGetUniqueSpy.mockReset().mockResolvedValue(entryRow())
    moodEntryUpdateSpy
      .mockReset()
      .mockImplementation(async () => entryRow({ weatherSnapshot: null }))
    getCachedWeatherSnapshotSpy.mockReset().mockResolvedValue(PALMA_WEATHER)
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given a re-anchor to a fresh fix with a city and a light, should store both alongside the new weather', async () => {
    await run({ ...PALMA, weatherFixAgeMs: 0, placeLabel: 'Palma', lightBucket: 'full-light' })

    expect(updateData()).toMatchObject({
      placeLabel: 'Palma',
      placeLat: 39.57,
      placeLng: 2.64,
      lightBucket: 'full-light',
    })
  })

  it('Given a re-anchor from a 1.1 client that sends coordinates only, should store no place and no light', async () => {
    await run({ ...PALMA, weatherFixAgeMs: 0 })

    const data = updateData()
    expect(data).not.toHaveProperty('placeLabel')
    expect(data).not.toHaveProperty('placeLat')
    expect(data).not.toHaveProperty('placeLng')
    expect(data).not.toHaveProperty('lightBucket')
  })

  it('Given a re-anchor to a two-hour-old reserve fix, should store no place and no light', async () => {
    await run({ ...PALMA, weatherFixAgeMs: TWO_HOURS_MS, placeLabel: 'Palma', lightBucket: 'dusk' })

    const data = updateData()
    expect(data).not.toHaveProperty('placeLabel')
    expect(data).not.toHaveProperty('lightBucket')
  })

  it('Given a city and a light without coordinates, should refuse the payload as empty', async () => {
    await expect(run({ placeLabel: 'Palma', lightBucket: 'dusk' })).rejects.toMatchObject({
      code: 'EMPTY_UPDATE',
    })
  })

  it('Given a mood edit that carries a city and a light but no coordinates, should never write them', async () => {
    await run({ intensity: 2, placeLabel: 'Palma', lightBucket: 'dusk' })

    const data = updateData()
    expect(data).not.toHaveProperty('placeLabel')
    expect(data).not.toHaveProperty('lightBucket')
  })
})
