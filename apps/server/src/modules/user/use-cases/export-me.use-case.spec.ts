import { FormatRegistry } from '@sinclair/typebox'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { dictionaries } from '@tides/translations'

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
FormatRegistry.Set('date-time', (value) => ISO_DATE_TIME.test(value))
FormatRegistry.Set('date', (value) => ISO_DATE.test(value))
FormatRegistry.Set('email', (value) => EMAIL.test(value))

const getUniqueSpy = vi.fn()
const getManySpy = vi.fn()
const insightGetManySpy = vi.fn()
const memoryGetManySpy = vi.fn()
const questionSetForUserSpy = vi.fn()
const paywallEnabledMock = vi.fn(() => false)

vi.mock('../repositories/day-page-export.repository', () => ({
  DayPageExportRepository: class {
    loadLabels = async () => []
    loadThreadChoices = async () => []
    loadEntryReplies = async () => []
  },
}))
vi.mock('../../auth/repositories/client-sighting.repository', () => ({
  ClientSightingRepository: class {
    getMany = async () => []
  },
}))

vi.mock('../../auth/repositories/user.repository', () => ({
  UserRepository: class {
    getUnique = getUniqueSpy
  },
}))

vi.mock('../../mood-entry/repositories/mood-entry.repository', () => ({
  MoodEntryInclude: { weatherSnapshot: true },
  MoodEntryRepository: class {
    getMany = getManySpy
  },
}))

vi.mock('../../dream-entry/repositories/dream-entry.repository', () => ({
  DreamEntryRepository: class {
    getMany = async () => []
  },
}))

vi.mock('../../essays/repositories/essay-state.repository', () => ({
  EssayStateRepository: class {
    getMany = async () => []
  },
}))

vi.mock('../../insights/repositories/user-memory-fact.repository', () => ({
  UserMemoryFactRepository: class {
    getMany = memoryGetManySpy
  },
}))

vi.mock('../../insights/repositories/insight-item.repository', () => ({
  InsightItemRepository: class {
    getMany = insightGetManySpy
  },
}))

vi.mock('../../awareness/repositories/awareness-opportunity.repository', () => ({
  PrismaAwarenessOpportunityRepository: class {
    loadAll = async () => []
  },
}))

vi.mock('../../awareness/repositories/awareness-state.repository', () => ({
  PrismaAwarenessStateRepository: class {
    load = async () => null
  },
}))

vi.mock('../../awareness/repositories/awareness.repository', () => ({
  PrismaAwarenessRepository: class {
    loadHypotheses = async () => []
    loadClaims = async () => []
  },
}))

vi.mock('../../questions/repositories/question-set-response.repository', () => ({
  QuestionSetResponseRepository: class {
    forUser = questionSetForUserSpy
  },
}))

vi.mock('../../../services/tides-plus/config', async () => {
  const actual = await vi.importActual<
    typeof import('../../../services/tides-plus/config')
  >('../../../services/tides-plus/config')
  return {
    ...actual,
    tidesPlusConfig: { ...actual.tidesPlusConfig, paywallEnabled: paywallEnabledMock },
  }
})

const { ExportMeUseCase } = await import('./export-me.use-case')

const USER_ID = 'user-test-id'

const baseUserRow = {
  id: USER_ID,
  email: 'user@example.com',
  language: 'en',
  theme: 'dark',
  createdAt: new Date('2026-01-01T00:00:00Z'),
  locationLabel: null,
  locationLat: null,
  locationLng: null,
  birthDate: null,
  birthTime: null,
  birthPlace: null,
  birthPlaceLat: null,
  birthPlaceLng: null,
  natalChart: null,
  name: null,
  onboardedAt: null,
  aiReflectionsEnabled: true,
  isPremium: false,
  trialEndsAt: null as Date | null,
}

const ASTRO_SNAPSHOT = {
  capturedAt: '2026-07-01T12:00:00.000Z',
  positions: {
    sun: { sign: 'Cancer', degree: 9 },
    moon: { sign: 'Aries', degree: 5 },
  },
}

const baseEntryRow = {
  id: 'entry-1',
  userId: USER_ID,
  intensity: 3,
  descriptor: 'steady',
  reflection: 'a calm day',
  capturedAt: new Date('2026-07-01T12:00:00.000Z'),
  moonPhase: { phase: 'waxing_gibbous', illumination: 0.7 },
  astroSnapshot: ASTRO_SNAPSHOT,
  weatherSnapshot: {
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
  },
  createdAt: new Date('2026-07-01T12:00:05.000Z'),
  updatedAt: new Date('2026-07-01T12:00:05.000Z'),
}

describe('[ExportMeUseCase]', () => {
  beforeEach(() => {
    getUniqueSpy.mockReset()
    getManySpy.mockReset()
    insightGetManySpy.mockReset().mockResolvedValue([])
    memoryGetManySpy.mockReset().mockResolvedValue([])
    questionSetForUserSpy.mockReset().mockResolvedValue([])
    paywallEnabledMock.mockReset().mockReturnValue(false)
  })

  it('Given saved readings, should export daily and historical Android insights with their stored context', async () => {
    getUniqueSpy.mockResolvedValueOnce(baseUserRow)
    getManySpy.mockResolvedValueOnce([])
    const createdAt = new Date('2026-10-01T12:00:00.000Z')
    const baseInsight = {
      userId: USER_ID,
      moodEntryId: null,
      source: 'ai',
      locale: 'en',
      title: 'A quiet note',
      body: 'The saved reading.',
      contextJson: { priorEntry: 'a short memory' },
      weeklyWindowKey: null,
      civilDayKey: null,
      templateId: null,
      createdAt,
    }
    insightGetManySpy.mockResolvedValueOnce([
      { ...baseInsight, id: 'daily-1', cadence: 'daily', moodEntryId: 'entry-1' },
      { ...baseInsight, id: 'weekly-1', cadence: 'weekly', weeklyWindowKey: '2026-10-04' },
      { ...baseInsight, id: 'horoscope-1', cadence: 'horoscope', contextJson: { sign: 'Pisces' } },
      { ...baseInsight, id: 'natal-1', cadence: 'natal-story', locale: 'ca', body: 'An older reading.' },
    ])

    const result = await new ExportMeUseCase().execute(USER_ID)

    expect(insightGetManySpy).toHaveBeenCalledWith({
      where: { userId: USER_ID },
      orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
    })
    expect(result.insights.map((insight) => insight.cadence)).toEqual([
      'daily', 'weekly', 'horoscope', 'natal-story',
    ])
    expect(result.insights[0]).toMatchObject({
      id: 'daily-1',
      moodEntryId: 'entry-1',
      contextJson: { priorEntry: 'a short memory' },
      createdAt: createdAt.toISOString(),
    })
    expect(result.insights[2]).toMatchObject({ contextJson: { sign: 'Pisces' } })
    expect(result.insights[3]).toMatchObject({ locale: 'ca', body: 'An older reading.' })
  })

  it('Given a daily reading with its stored parts, should export them, and leave the key off every row without one', async () => {
    getUniqueSpy.mockResolvedValueOnce(baseUserRow)
    getManySpy.mockResolvedValueOnce([])
    const readingJson = {
      version: 1,
      paragraphs: ['Laura te ha llamado.'],
      echo: null,
      question: '¿Qué le dirías?',
      care: false,
    }
    const row = {
      userId: USER_ID,
      moodEntryId: 'entry-1',
      cadence: 'daily',
      source: 'ai',
      locale: 'es',
      title: 'La llamada',
      body: 'Laura te ha llamado.\n\n¿Qué le dirías?',
      contextJson: {},
      weeklyWindowKey: null,
      civilDayKey: null,
      templateId: null,
      createdAt: new Date('2026-10-20T19:00:00.000Z'),
    }
    insightGetManySpy.mockResolvedValueOnce([
      { ...row, id: 'reading-1', readingJson },
      { ...row, id: 'older-1', readingJson: null },
    ])

    const result = await new ExportMeUseCase().execute(USER_ID)

    expect(result.insights[0]).toMatchObject({ id: 'reading-1', readingJson })
    expect('readingJson' in result.insights[1]!).toBe(false)
  })

  it('Given no saved readings, should include an empty insights array', async () => {
    getUniqueSpy.mockResolvedValueOnce(baseUserRow)
    getManySpy.mockResolvedValueOnce([])

    const result = await new ExportMeUseCase().execute(USER_ID)

    expect(result.insights).toEqual([])
  })

  it('Given an entry with an astroSnapshot, should include it in the exported entry', async () => {
    getUniqueSpy.mockResolvedValueOnce(baseUserRow)
    getManySpy.mockResolvedValueOnce([baseEntryRow])

    const result = await new ExportMeUseCase().execute(USER_ID)

    expect(result.entries[0]?.astroSnapshot).toEqual(ASTRO_SNAPSHOT)
  })

  it('Given an entry without an astroSnapshot, should export it as null', async () => {
    getUniqueSpy.mockResolvedValueOnce(baseUserRow)
    getManySpy.mockResolvedValueOnce([{ ...baseEntryRow, astroSnapshot: null }])

    const result = await new ExportMeUseCase().execute(USER_ID)

    expect(result.entries[0]?.astroSnapshot).toBeNull()
  })

  it('Given an entry, should keep every previously exported field unchanged alongside astroSnapshot', async () => {
    getUniqueSpy.mockResolvedValueOnce(baseUserRow)
    getManySpy.mockResolvedValueOnce([baseEntryRow])

    const result = await new ExportMeUseCase().execute(USER_ID)
    const entry = result.entries[0]

    expect(entry).toMatchObject({
      id: 'entry-1',
      intensity: 3,
      descriptor: 'steady',
      reflection: 'a calm day',
      capturedAt: '2026-07-01T12:00:00.000Z',
      moonPhase: { phase: 'waxing_gibbous', illumination: 0.7 },
      weather: {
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
      },
      createdAt: '2026-07-01T12:00:05.000Z',
      updatedAt: '2026-07-01T12:00:05.000Z',
    })
  })

  it('Given isPremium false and an active trial, should export effective isPremium true alongside the raw trialEndsAt', async () => {
    const trialEndsAt = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000)
    getUniqueSpy.mockResolvedValueOnce({ ...baseUserRow, isPremium: false, trialEndsAt })
    getManySpy.mockResolvedValueOnce([])

    const result = await new ExportMeUseCase().execute(USER_ID)

    expect(result.user.isPremium).toBe(true)
    expect(result.user.trialEndsAt).toBe(trialEndsAt.toISOString())
  })

  it('Given a flagged entry, should export safetyFlag true', async () => {
    getUniqueSpy.mockResolvedValueOnce(baseUserRow)
    getManySpy.mockResolvedValueOnce([{ ...baseEntryRow, safetyFlag: true }])

    const result = await new ExportMeUseCase().execute(USER_ID)

    expect(result.entries[0]?.safetyFlag).toBe(true)
  })

  it('Given an unflagged entry, should export an explicit safetyFlag false', async () => {
    getUniqueSpy.mockResolvedValueOnce(baseUserRow)
    getManySpy.mockResolvedValueOnce([{ ...baseEntryRow, safetyFlag: false }])

    const result = await new ExportMeUseCase().execute(USER_ID)

    expect(result.entries[0]?.safetyFlag).toBe(false)
  })

  it('Given an entry that kept the light and the place it was written in, should export all four stored values', async () => {
    getUniqueSpy.mockResolvedValueOnce(baseUserRow)
    getManySpy.mockResolvedValueOnce([
      { ...baseEntryRow, lightBucket: 'dusk', placeLabel: 'Lisboa', placeLat: 38.72, placeLng: -9.14 },
    ])

    const result = await new ExportMeUseCase().execute(USER_ID)

    expect(result.entries[0]).toMatchObject({
      lightBucket: 'dusk',
      placeLabel: 'Lisboa',
      placeLat: 38.72,
      placeLng: -9.14,
    })
  })

  it('Given an entry written before the light and place existed, should export them as null', async () => {
    getUniqueSpy.mockResolvedValueOnce(baseUserRow)
    getManySpy.mockResolvedValueOnce([baseEntryRow])

    const result = await new ExportMeUseCase().execute(USER_ID)

    expect(result.entries[0]).toMatchObject({
      lightBucket: null,
      placeLabel: null,
      placeLat: null,
      placeLng: null,
    })
  })

  it('Given an EN user, should include the EN safetyFlag field note and export version 2', async () => {
    getUniqueSpy.mockResolvedValueOnce(baseUserRow)
    getManySpy.mockResolvedValueOnce([])

    const result = await new ExportMeUseCase().execute(USER_ID)

    expect(result.version).toBe(2)
    expect(result.fieldNotes.safetyFlag).toBe(
      dictionaries.en['export.field-notes.safety-flag'],
    )
  })

  it('Given a stored reflectionLens, should carry it inside user and keep export version 2', async () => {
    getUniqueSpy.mockResolvedValueOnce({ ...baseUserRow, reflectionLens: 'cbt' })
    getManySpy.mockResolvedValueOnce([])

    const result = await new ExportMeUseCase().execute(USER_ID)

    expect(result.user.reflectionLens).toBe('cbt')
    expect(result.version).toBe(2)
  })

  it('Given a stored astrologyEnabled false, should carry it inside the exported user', async () => {
    getUniqueSpy.mockResolvedValueOnce({ ...baseUserRow, astrologyEnabled: false })
    getManySpy.mockResolvedValueOnce([])

    const result = await new ExportMeUseCase().execute(USER_ID)

    expect(result.user.astrologyEnabled).toBe(false)
  })

  it('Given no stored astrologyEnabled, should default the exported value to false', async () => {
    getUniqueSpy.mockResolvedValueOnce(baseUserRow)
    getManySpy.mockResolvedValueOnce([])

    const result = await new ExportMeUseCase().execute(USER_ID)

    expect(result.user.astrologyEnabled).toBe(false)
  })

  it('Given a stored roomSkyExcluded, should carry the exercised opt-out into the export', async () => {
    getUniqueSpy.mockResolvedValueOnce({ ...baseUserRow, roomSkyExcluded: true })
    getManySpy.mockResolvedValueOnce([])

    const result = await new ExportMeUseCase().execute(USER_ID)

    expect(result.user.roomSkyExcluded).toBe(true)
  })

  it('Given a user never asked about the room sky, should export null rather than a decision', async () => {
    getUniqueSpy.mockResolvedValueOnce(baseUserRow)
    getManySpy.mockResolvedValueOnce([])

    const result = await new ExportMeUseCase().execute(USER_ID)

    expect(result.user.roomSkyExcluded).toBeNull()
  })

  it('Given an ES user, should include the ES safetyFlag field note', async () => {
    getUniqueSpy.mockResolvedValueOnce({ ...baseUserRow, language: 'es' })
    getManySpy.mockResolvedValueOnce([])

    const result = await new ExportMeUseCase().execute(USER_ID)

    expect(result.fieldNotes.safetyFlag).toBe(
      dictionaries.es['export.field-notes.safety-flag'],
    )
  })

  it('Given an unsupported language, should fall back to the EN safetyFlag field note', async () => {
    getUniqueSpy.mockResolvedValueOnce({ ...baseUserRow, language: 'fr' })
    getManySpy.mockResolvedValueOnce([])

    const result = await new ExportMeUseCase().execute(USER_ID)

    expect(result.fieldNotes.safetyFlag).toBe(
      dictionaries.en['export.field-notes.safety-flag'],
    )
  })

  it('Given a user with two facts, should include both under memoryFacts in the encoded export, newest first', async () => {
    getUniqueSpy.mockResolvedValueOnce(baseUserRow)
    getManySpy.mockResolvedValueOnce([])
    memoryGetManySpy.mockResolvedValueOnce([
      {
        moodEntryId: 'entry-2',
        keywords: ['work'],
        moodSignal: 'heavy-and-holding',
        themes: ['work'],
        openThread: { label: 'the deadline', feeling: 'dread' },
        lens: null,
        createdAt: new Date('2026-07-10T12:00:00.000Z'),
      },
      {
        moodEntryId: 'entry-1',
        keywords: ['sleep'],
        moodSignal: 'steady-and-quiet',
        themes: [],
        openThread: null,
        lens: null,
        createdAt: new Date('2026-07-01T12:00:00.000Z'),
      },
    ])

    const result = await new ExportMeUseCase().execute(USER_ID)

    expect(result.memoryFacts).toEqual([
      {
        moodEntryId: 'entry-2',
        keywords: ['work'],
        moodSignal: 'heavy-and-holding',
        themes: ['work'],
        openThread: { label: 'the deadline', feeling: 'dread' },
        lens: null,
        createdAt: '2026-07-10T12:00:00.000Z',
      },
      {
        moodEntryId: 'entry-1',
        keywords: ['sleep'],
        moodSignal: 'steady-and-quiet',
        themes: [],
        openThread: null,
        lens: null,
        createdAt: '2026-07-01T12:00:00.000Z',
      },
    ])
  })

  it('Given a user with none, should include memoryFacts: []', async () => {
    getUniqueSpy.mockResolvedValueOnce(baseUserRow)
    getManySpy.mockResolvedValueOnce([])
    memoryGetManySpy.mockResolvedValueOnce([])

    const result = await new ExportMeUseCase().execute(USER_ID)

    expect(result.memoryFacts).toEqual([])
  })

  it('Given one Phase 2 fact (lens: null) and one Phase 3 fact (lens: cbt), should export both with their stored lens values', async () => {
    getUniqueSpy.mockResolvedValueOnce(baseUserRow)
    getManySpy.mockResolvedValueOnce([])
    memoryGetManySpy.mockResolvedValueOnce([
      {
        moodEntryId: 'entry-phase3',
        keywords: ['work'],
        moodSignal: 'heavy-and-holding',
        themes: ['work'],
        openThread: null,
        lens: 'cbt',
        createdAt: new Date('2026-08-19T12:00:00.000Z'),
      },
      {
        moodEntryId: 'entry-phase2',
        keywords: ['sleep'],
        moodSignal: 'steady-and-quiet',
        themes: [],
        openThread: null,
        lens: null,
        createdAt: new Date('2026-07-01T12:00:00.000Z'),
      },
    ])

    const result = await new ExportMeUseCase().execute(USER_ID)

    expect(result.memoryFacts[0]?.lens).toBe('cbt')
    expect(result.memoryFacts[1]?.lens).toBeNull()
  })

  it('Given a stored fact whose keywords JSON is not an array, should export keywords: [] rather than throwing', async () => {
    getUniqueSpy.mockResolvedValueOnce(baseUserRow)
    getManySpy.mockResolvedValueOnce([])
    memoryGetManySpy.mockResolvedValueOnce([
      {
        moodEntryId: 'entry-1',
        keywords: 'not-an-array',
        moodSignal: null,
        themes: { also: 'not-an-array' },
        openThread: null,
        lens: null,
        createdAt: new Date('2026-07-01T12:00:00.000Z'),
      },
    ])

    const result = await new ExportMeUseCase().execute(USER_ID)

    expect(result.memoryFacts[0]?.keywords).toEqual([])
    expect(result.memoryFacts[0]?.themes).toEqual([])
  })
})
