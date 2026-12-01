import { FormatRegistry } from '@sinclair/typebox'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { LIVE_ANCHOR_MAX_FIX_AGE_MS } from '@tides/models'

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/
FormatRegistry.Set('date-time', (value) => ISO_DATE_TIME.test(value))
FormatRegistry.Set('date', (value) => ISO_DATE.test(value))

const {
  userGetUniqueSpy,
  moodEntryGetOneSpy,
  moodEntryCreateSpy,
  getTransitSnapshotSpy,
  getCachedWeatherSnapshotSpy,
  enqueueSpy,
} = vi.hoisted(() => ({
  userGetUniqueSpy: vi.fn(),
  moodEntryGetOneSpy: vi.fn(),
  moodEntryCreateSpy: vi.fn(),
  getTransitSnapshotSpy: vi.fn(),
  getCachedWeatherSnapshotSpy: vi.fn(),
  enqueueSpy: vi.fn(() => true),
}))

vi.mock('../../auth/repositories/user.repository', () => ({
  UserRepository: class {
    getUnique = userGetUniqueSpy
  },
}))

vi.mock('../repositories/mood-entry.repository', () => ({
  MoodEntryInclude: { weatherSnapshot: true },
  MoodEntryRepository: class {
    getOne = moodEntryGetOneSpy
    create = moodEntryCreateSpy
  },
}))

vi.mock('../../../services/weather/weather-cache', () => ({
  getCachedWeatherSnapshot: getCachedWeatherSnapshotSpy,
}))

vi.mock('../../../services/dispatch-queue/dispatch-queue', () => ({
  enqueue: enqueueSpy,
}))

vi.mock('../../../services/ai/moderation-client', () => ({
  screenSelfHarm: vi.fn(async () => false),
}))

vi.mock('../../insights/use-cases/dispatch-insight.use-case', () => ({
  DispatchInsightUseCase: class {
    execute = vi.fn(async () => undefined)
  },
}))

vi.mock('../../insights/use-cases/_mindset-prompt', () => ({
  mindsetTimeOfDayFromOffset: () => 'morning',
}))

vi.mock('@tides/astro', async () => {
  const actual: Record<string, unknown> = await vi.importActual('@tides/astro')
  return {
    ...actual,
    getTransitSnapshot: (...args: unknown[]) => getTransitSnapshotSpy(...args),
  }
})

import { CreateMoodEntryUseCase } from './create-mood-entry.use-case'
import { resetSkyCache } from '../../../services/astro-cache/sky-cache'

const NOW = new Date('2026-07-12T12:00:00.000Z')

const WEATHER_STUB = {
  temperatureC: 24,
  apparentTemperatureC: 25,
  weatherCode: 1,
  cloudCoverPct: 10,
  precipitationMm: 0,
  humidityPct: 55,
  pressureHpa: 1013,
  windSpeedMs: 3,
  isDay: true,
  uvIndexMax: 6,
  sunriseAt: null,
  sunsetAt: null,
  utcOffsetSeconds: 0,
}

const USER_WITH_LOCATION = {
  locationLat: 41.39,
  locationLng: 2.16,
  birthDate: null,
  birthTime: null,
  birthPlaceLat: null,
  birthPlaceLng: null,
  aiReflectionsEnabled: false,
}

const createdRowFrom = (args: { data: Record<string, unknown> }) => ({
  id: 'entry-1',
  userId: 'user-1',
  intensity: args.data['intensity'],
  moodSlot: args.data['moodSlot'] ?? null,
  descriptor: args.data['descriptor'],
  reflection: args.data['reflection'],
  capturedAt: args.data['capturedAt'],
  moonPhase: null,
  moonSign: args.data['moonSign'] ?? null,
  createdAt: NOW,
  updatedAt: NOW,
  weatherSnapshot: null,
})

const PALMA = { weatherLat: 39.5696, weatherLng: 2.6502 }

const payloadWithCapturedAt = (capturedAt: string) => ({
  intensity: 3,
  descriptor: 'steady',
  reflection: 'a calm day',
  capturedAt,
  moonPhase: null,
})

const createdWeatherSnapshot = () => {
  const createArgs = moodEntryCreateSpy.mock.calls[0]?.[0] as {
    data: { weatherSnapshot?: { create?: Record<string, unknown> } }
  }
  return createArgs.data.weatherSnapshot?.create ?? null
}

const isReplayFetchedFromCreateArgs = () =>
  createdWeatherSnapshot()?.['isReplayFetched']

describe('[CreateMoodEntryUseCase] replay-weather provenance flag', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(NOW)
    resetSkyCache()
    userGetUniqueSpy.mockReset().mockResolvedValue(USER_WITH_LOCATION)
    moodEntryGetOneSpy.mockReset().mockResolvedValue(null)
    moodEntryCreateSpy.mockReset().mockImplementation(async (args) => createdRowFrom(args))
    getTransitSnapshotSpy.mockReset().mockImplementation(() => {
      throw new Error('no birth place, should not be called')
    })
    getCachedWeatherSnapshotSpy.mockReset().mockResolvedValue(WEATHER_STUB)
    enqueueSpy.mockClear()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given an entry captured just now, should not flag the weather snapshot as replay-fetched', async () => {
    await new CreateMoodEntryUseCase().execute(
      'user-1',
      payloadWithCapturedAt(NOW.toISOString()),
    )

    expect(isReplayFetchedFromCreateArgs()).toBe(false)
  })

  it('Given an entry captured 2 days ago (outbox replay), should flag the weather snapshot as replay-fetched', async () => {
    const twoDaysAgo = new Date(NOW.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString()
    const replayedDayRange = {
      from: '2026-07-10T00:00:00.000Z',
      to: '2026-07-11T00:00:00.000Z',
    }

    await new CreateMoodEntryUseCase().execute(
      'user-1',
      payloadWithCapturedAt(twoDaysAgo),
      replayedDayRange,
    )

    expect(isReplayFetchedFromCreateArgs()).toBe(true)
  })

  it('Given an entry captured just under the 3h threshold, should not flag the weather snapshot as replay-fetched', async () => {
    const justUnderThreshold = new Date(
      NOW.getTime() - (3 * 60 * 60 * 1000 - 1000),
    ).toISOString()

    await new CreateMoodEntryUseCase().execute(
      'user-1',
      payloadWithCapturedAt(justUnderThreshold),
    )

    expect(isReplayFetchedFromCreateArgs()).toBe(false)
  })

  it('Given an entry captured just over the 3h threshold, should flag the weather snapshot as replay-fetched', async () => {
    const justOverThreshold = new Date(
      NOW.getTime() - (3 * 60 * 60 * 1000 + 1000),
    ).toISOString()

    await new CreateMoodEntryUseCase().execute(
      'user-1',
      payloadWithCapturedAt(justOverThreshold),
    )

    expect(isReplayFetchedFromCreateArgs()).toBe(true)
  })

  it('Given a stale capture replayed with a fresh device fix, should persist it as both live-anchored and replay-fetched', async () => {
    const tenHoursAgo = new Date(NOW.getTime() - 10 * 60 * 60 * 1000).toISOString()

    await new CreateMoodEntryUseCase().execute('user-1', {
      ...payloadWithCapturedAt(tenHoursAgo),
      ...PALMA,
      weatherFixAgeMs: 0,
    })

    expect(createdWeatherSnapshot()).toMatchObject({
      isLiveAnchored: true,
      isReplayFetched: true,
    })
  })
})

describe('[CreateMoodEntryUseCase] live-anchor provenance flag', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(NOW)
    resetSkyCache()
    userGetUniqueSpy.mockReset().mockResolvedValue(USER_WITH_LOCATION)
    moodEntryGetOneSpy.mockReset().mockResolvedValue(null)
    moodEntryCreateSpy.mockReset().mockImplementation(async (args) => createdRowFrom(args))
    getTransitSnapshotSpy.mockReset().mockImplementation(() => {
      throw new Error('no birth place, should not be called')
    })
    getCachedWeatherSnapshotSpy.mockReset().mockResolvedValue(WEATHER_STUB)
    enqueueSpy.mockClear()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given the client read a fresh fix, should fetch from it and mark the snapshot live-anchored', async () => {
    await new CreateMoodEntryUseCase().execute('user-1', {
      ...payloadWithCapturedAt(NOW.toISOString()),
      ...PALMA,
      weatherFixAgeMs: 0,
    })

    expect(getCachedWeatherSnapshotSpy.mock.calls[0]?.slice(0, 2)).toEqual([
      39.57, 2.64,
    ])
    expect(createdWeatherSnapshot()).toMatchObject({ isLiveAnchored: true })
  })

  it('Given a fix at the freshness limit, should still mark the snapshot live-anchored', async () => {
    await new CreateMoodEntryUseCase().execute('user-1', {
      ...payloadWithCapturedAt(NOW.toISOString()),
      ...PALMA,
      weatherFixAgeMs: LIVE_ANCHOR_MAX_FIX_AGE_MS,
    })

    expect(createdWeatherSnapshot()).toMatchObject({ isLiveAnchored: true })
  })

  it('Given a fix one millisecond past the freshness limit, should leave the snapshot re-anchorable', async () => {
    await new CreateMoodEntryUseCase().execute('user-1', {
      ...payloadWithCapturedAt(NOW.toISOString()),
      ...PALMA,
      weatherFixAgeMs: LIVE_ANCHOR_MAX_FIX_AGE_MS + 1,
    })

    expect(createdWeatherSnapshot()).toMatchObject({ isLiveAnchored: false })
  })

  it('Given a two-hour-old reserve fix, should anchor the weather there but leave the entry re-anchorable', async () => {
    await new CreateMoodEntryUseCase().execute('user-1', {
      ...payloadWithCapturedAt(NOW.toISOString()),
      ...PALMA,
      weatherFixAgeMs: 2 * 60 * 60 * 1000,
    })

    expect(getCachedWeatherSnapshotSpy.mock.calls[0]?.slice(0, 2)).toEqual([
      39.57, 2.64,
    ])
    expect(createdWeatherSnapshot()).toMatchObject({ isLiveAnchored: false })
  })

  it('Given coordinates from a client that sends no fix age, should anchor the weather there but leave the entry re-anchorable', async () => {
    await new CreateMoodEntryUseCase().execute('user-1', {
      ...payloadWithCapturedAt(NOW.toISOString()),
      ...PALMA,
    })

    expect(getCachedWeatherSnapshotSpy.mock.calls[0]?.slice(0, 2)).toEqual([
      39.57, 2.64,
    ])
    expect(createdWeatherSnapshot()).toMatchObject({ isLiveAnchored: false })
  })

  it('Given the client sent no coordinates, should fall back to the saved location and leave the snapshot re-anchorable', async () => {
    await new CreateMoodEntryUseCase().execute(
      'user-1',
      payloadWithCapturedAt(NOW.toISOString()),
    )

    expect(getCachedWeatherSnapshotSpy.mock.calls[0]?.slice(0, 2)).toEqual([41.39, 2.16])
    expect(createdWeatherSnapshot()).toMatchObject({ isLiveAnchored: false })
  })

  it('Given a fresh fix but no reachable coordinates, should not treat the age alone as an anchor', async () => {
    await new CreateMoodEntryUseCase().execute('user-1', {
      ...payloadWithCapturedAt(NOW.toISOString()),
      weatherFixAgeMs: 0,
    })

    expect(getCachedWeatherSnapshotSpy.mock.calls[0]?.slice(0, 2)).toEqual([41.39, 2.16])
    expect(createdWeatherSnapshot()).toMatchObject({ isLiveAnchored: false })
  })
})

const createdData = () =>
  (moodEntryCreateSpy.mock.calls[0]?.[0] as { data: Record<string, unknown> }).data

describe('[CreateMoodEntryUseCase] the light and the place an entry was written in', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(NOW)
    resetSkyCache()
    userGetUniqueSpy.mockReset().mockResolvedValue(USER_WITH_LOCATION)
    moodEntryGetOneSpy.mockReset().mockResolvedValue(null)
    moodEntryCreateSpy.mockReset().mockImplementation(async (args) => createdRowFrom(args))
    getTransitSnapshotSpy.mockReset()
    getCachedWeatherSnapshotSpy.mockReset().mockResolvedValue(WEATHER_STUB)
    enqueueSpy.mockClear()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given a fresh fix with a city and a light, should store the light, the city and coordinates snapped to the 0.03 grid', async () => {
    await new CreateMoodEntryUseCase().execute('user-1', {
      ...payloadWithCapturedAt(NOW.toISOString()),
      ...PALMA,
      weatherFixAgeMs: 0,
      lightBucket: 'full-light',
      placeLabel: 'Palma',
    })

    expect(createdData()).toMatchObject({
      lightBucket: 'full-light',
      placeLabel: 'Palma',
      placeLat: 39.57,
      placeLng: 2.64,
    })
  })

  it('Given a precise Barcelona fix from an older client, should fetch the weather and store the place on the grid point, never the raw fix', async () => {
    await new CreateMoodEntryUseCase().execute('user-1', {
      ...payloadWithCapturedAt(NOW.toISOString()),
      weatherLat: 41.387412,
      weatherLng: 2.168612,
      weatherFixAgeMs: 0,
      placeLabel: 'Barcelona',
    })

    expect(getCachedWeatherSnapshotSpy.mock.calls[0]?.slice(0, 2)).toEqual([41.4, 2.16])
    expect(createdData()).toMatchObject({ placeLat: 41.4, placeLng: 2.16 })
  })

  it('Given the exact body a 1.1 client sends with a live fix, should store no place and no light', async () => {
    await new CreateMoodEntryUseCase().execute('user-1', {
      ...payloadWithCapturedAt(NOW.toISOString()),
      ...PALMA,
      weatherFixAgeMs: 0,
      clientTimeZone: 'Europe/Madrid',
    })

    const data = createdData()
    expect(data).not.toHaveProperty('lightBucket')
    expect(data).not.toHaveProperty('placeLabel')
    expect(data).not.toHaveProperty('placeLat')
    expect(data).not.toHaveProperty('placeLng')
  })

  it('Given no live fix, should store nothing even though the saved place feeds the weather', async () => {
    await new CreateMoodEntryUseCase().execute('user-1', {
      ...payloadWithCapturedAt(NOW.toISOString()),
      lightBucket: 'dusk',
      placeLabel: 'Barcelona',
    })

    expect(getCachedWeatherSnapshotSpy.mock.calls[0]?.slice(0, 2)).toEqual([41.39, 2.16])
    expect(createdData()).not.toHaveProperty('lightBucket')
    expect(createdData()).not.toHaveProperty('placeLabel')
  })

  it('Given a fix older than the live limit, should store no place and no light', async () => {
    await new CreateMoodEntryUseCase().execute('user-1', {
      ...payloadWithCapturedAt(NOW.toISOString()),
      ...PALMA,
      weatherFixAgeMs: LIVE_ANCHOR_MAX_FIX_AGE_MS + 1,
      lightBucket: 'dusk',
      placeLabel: 'Palma',
    })

    expect(createdData()).not.toHaveProperty('lightBucket')
    expect(createdData()).not.toHaveProperty('placeLabel')
  })
})
