import { FormatRegistry } from '@sinclair/typebox'
import { Prisma } from '@prisma/client'
import { describe, it, expect, vi, beforeAll, beforeEach, afterEach } from 'vitest'

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/
FormatRegistry.Set('date-time', (value) => ISO_DATE_TIME.test(value))
FormatRegistry.Set('date', (value) => ISO_DATE.test(value))

const {
  userGetUniqueSpy,
  moodEntryGetOneSpy,
  moodEntryCreateSpy,
  moodEntryUpdateSpy,
  getTransitSnapshotSpy,
  getSkySpy,
  enqueueSpy,
  dispatchInsightExecuteSpy,
  dispatchPatternExecuteSpy,
  refreshAwarenessExecuteSpy,
  screenSelfHarmSpy,
  resumeThreadExecuteSpy,
} = vi.hoisted(() => ({
  userGetUniqueSpy: vi.fn(),
  moodEntryGetOneSpy: vi.fn(),
  moodEntryCreateSpy: vi.fn(),
  moodEntryUpdateSpy: vi.fn(),
  getTransitSnapshotSpy: vi.fn(),
  getSkySpy: vi.fn(),
  enqueueSpy: vi.fn((task: () => Promise<void>) => {
    void task()
    return true
  }),
  dispatchInsightExecuteSpy: vi.fn(async () => undefined),
  dispatchPatternExecuteSpy: vi.fn(async () => undefined),
  refreshAwarenessExecuteSpy: vi.fn(async (_input: { userId: string; localDay: string }) => undefined),
  screenSelfHarmSpy: vi.fn(async () => false),
  resumeThreadExecuteSpy: vi.fn(),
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
    update = moodEntryUpdateSpy
  },
}))

vi.mock('../../../services/weather/weather-cache', () => ({
  getCachedWeatherSnapshot: vi.fn(async () => null),
}))

vi.mock('../../../services/dispatch-queue/dispatch-queue', () => ({
  enqueue: enqueueSpy,
}))

vi.mock('../../../services/ai/moderation-client', () => ({
  screenSelfHarm: screenSelfHarmSpy,
}))

vi.mock('../../insights/use-cases/dispatch-insight.use-case', () => ({
  DispatchInsightUseCase: class {
    execute = dispatchInsightExecuteSpy
  },
}))

vi.mock('../../day-page/use-cases/resume-thread.use-case', () => ({
  ResumeThreadUseCase: class {
    execute = resumeThreadExecuteSpy
  },
}))

vi.mock('../../insights/use-cases/_mindset-prompt', () => ({
  mindsetTimeOfDayFromOffset: () => 'morning',
}))

vi.mock('../../insights/use-cases/dispatch-leaning-if-due.use-case', () => ({
  DispatchLeaningIfDueUseCase: class {
    execute = vi.fn(async () => undefined)
  },
}))

vi.mock('../../awareness/use-cases/refresh-awareness.use-case', async () => ({
  ...(await vi.importActual<typeof import('../../awareness/use-cases/refresh-awareness.use-case')>(
    '../../awareness/use-cases/refresh-awareness.use-case',
  )),
  RefreshAwarenessUseCase: class {
    execute = refreshAwarenessExecuteSpy
  },
}))

vi.mock('../../insights/use-cases/dispatch-pattern-if-due.use-case', () => ({
  DispatchPatternIfDueUseCase: class {
    execute = dispatchPatternExecuteSpy
  },
}))

vi.mock('@tides/astro', async () => {
  const actual: Record<string, unknown> = await vi.importActual('@tides/astro')
  return {
    ...actual,
    getTransitSnapshot: (...args: unknown[]) => getTransitSnapshotSpy(...args),
    getSky: (...args: unknown[]) => getSkySpy(...args),
  }
})

import { CreateMoodEntryUseCase } from './create-mood-entry.use-case'
import { resetSkyCache } from '../../../services/astro-cache/sky-cache'

let realGetSky: (date: Date) => ReturnType<typeof import('@tides/astro').getSky>

beforeAll(async () => {
  const actual = await vi.importActual<typeof import('@tides/astro')>('@tides/astro')
  realGetSky = actual.getSky
})

const CAPTURED_AT = '2026-07-01T12:03:00.000Z'
const NOW = new Date('2026-07-01T12:05:00.000Z')

const GEOCENTRIC_TRANSIT_SNAPSHOT = {
  capturedAt: CAPTURED_AT,
  positions: {
    sun: { sign: 'Cancer', degree: 9 },
    moon: { sign: 'Aries', degree: 5 },
  },
}

const defaultTransitSnapshotImpl = () => GEOCENTRIC_TRANSIT_SNAPSHOT

const PAYLOAD = {
  intensity: 3,
  descriptor: 'steady',
  reflection: 'a calm day',
  capturedAt: CAPTURED_AT,
  moonPhase: null,
}

const USER_WITH_BIRTH_PLACE = {
  locationLat: null,
  locationLng: null,
  birthDate: new Date('1990-03-21'),
  birthTime: '08:30',
  birthPlaceLat: 41.39,
  birthPlaceLng: 2.16,
  aiReflectionsEnabled: false,
}

const USER_WITHOUT_BIRTH_PLACE = {
  ...USER_WITH_BIRTH_PLACE,
  birthPlaceLat: null,
  birthPlaceLng: null,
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
  safetyFlag: false,
  createdAt: new Date('2026-07-01T12:03:05.000Z'),
  updatedAt: new Date('2026-07-01T12:03:05.000Z'),
  weatherSnapshot: null,
})

describe('[CreateMoodEntryUseCase] sky snapshot sourcing', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(NOW)
    resetSkyCache()
    userGetUniqueSpy.mockReset()
    moodEntryGetOneSpy.mockReset().mockResolvedValue(null)
    moodEntryCreateSpy.mockReset().mockImplementation(async (args) => createdRowFrom(args))
    getTransitSnapshotSpy.mockReset().mockImplementation(defaultTransitSnapshotImpl)
    getSkySpy.mockReset().mockImplementation((date: Date) => realGetSky(date))
    enqueueSpy.mockClear()
    dispatchInsightExecuteSpy.mockClear()
    dispatchPatternExecuteSpy.mockClear()
    refreshAwarenessExecuteSpy.mockClear()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given a user with birth place coords, should source moonSign from the shared geocentric cache and astroSnapshot from a direct lookup in the same UTC frame', async () => {
    userGetUniqueSpy.mockResolvedValue(USER_WITH_BIRTH_PLACE)

    const result = await new CreateMoodEntryUseCase().execute('user-1', PAYLOAD)

    expect(getTransitSnapshotSpy).toHaveBeenCalledTimes(2)
    expect(getTransitSnapshotSpy).toHaveBeenCalledWith(new Date(CAPTURED_AT))

    const createArgs = moodEntryCreateSpy.mock.calls[0]?.[0] as {
      data: { moonSign: string | null; astroSnapshot: unknown }
    }
    expect(createArgs.data.moonSign).toBe('Aries')
    expect(createArgs.data.astroSnapshot).toBe(GEOCENTRIC_TRANSIT_SNAPSHOT)
    expect(result.moonSign).toBe('Aries')
  })

  it('Given a user without birth place coords, should still store moonSign but persist astroSnapshot as DbNull', async () => {
    userGetUniqueSpy.mockResolvedValue(USER_WITHOUT_BIRTH_PLACE)

    await new CreateMoodEntryUseCase().execute('user-1', PAYLOAD)

    expect(getTransitSnapshotSpy).toHaveBeenCalledTimes(1)
    const createArgs = moodEntryCreateSpy.mock.calls[0]?.[0] as {
      data: { moonSign: string | null; astroSnapshot: unknown }
    }
    expect(createArgs.data.moonSign).toBe('Aries')
    expect(createArgs.data.astroSnapshot).toBe(Prisma.DbNull)
  })

  it('Given an astrology-free iOS save from an account with birth data, should not compute or persist sign or transit data', async () => {
    userGetUniqueSpy.mockResolvedValue(USER_WITH_BIRTH_PLACE)

    await new CreateMoodEntryUseCase().execute('user-1', PAYLOAD, undefined, undefined, false)

    expect(getTransitSnapshotSpy).not.toHaveBeenCalled()
    const createArgs = moodEntryCreateSpy.mock.calls[0]?.[0] as {
      data: { moonSign: string | null; astroSnapshot: unknown }
    }
    expect(createArgs.data.moonSign).toBeNull()
    expect(createArgs.data.astroSnapshot).toBe(Prisma.DbNull)
  })

  it('Given two check-ins captured inside the same 15-minute bucket, should compute the shared geocentric snapshot once but the direct astroSnapshot per entry', async () => {
    userGetUniqueSpy.mockResolvedValue(USER_WITH_BIRTH_PLACE)

    await new CreateMoodEntryUseCase().execute('user-1', PAYLOAD)
    await new CreateMoodEntryUseCase().execute('user-2', {
      ...PAYLOAD,
      capturedAt: '2026-07-01T12:10:00.000Z',
    })

    expect(getTransitSnapshotSpy).toHaveBeenCalledTimes(3)
    const secondCreateArgs = moodEntryCreateSpy.mock.calls[1]?.[0] as {
      data: { moonSign: string | null; astroSnapshot: unknown }
    }
    expect(secondCreateArgs.data.moonSign).toBe('Aries')
    expect(secondCreateArgs.data.astroSnapshot).toBe(GEOCENTRIC_TRANSIT_SNAPSHOT)
  })

  it('Given a user without birth place coords, when the geocentric ephemeris throws, should fall back to null moonSign and DbNull astroSnapshot', async () => {
    userGetUniqueSpy.mockResolvedValue(USER_WITHOUT_BIRTH_PLACE)
    getTransitSnapshotSpy.mockImplementation(() => {
      throw new Error('ephemeris unavailable')
    })

    const result = await new CreateMoodEntryUseCase().execute('user-1', PAYLOAD)

    const createArgs = moodEntryCreateSpy.mock.calls[0]?.[0] as {
      data: { moonSign: string | null; astroSnapshot: unknown }
    }
    expect(createArgs.data.moonSign).toBeNull()
    expect(createArgs.data.astroSnapshot).toBe(Prisma.DbNull)
    expect(result.moonSign).toBeNull()
  })

  it('Given a user with birth place coords, when the direct astroSnapshot lookup throws, should reject the check-in', async () => {
    userGetUniqueSpy.mockResolvedValue(USER_WITH_BIRTH_PLACE)
    getTransitSnapshotSpy.mockImplementation(() => {
      throw new Error('ephemeris unavailable')
    })

    await expect(new CreateMoodEntryUseCase().execute('user-1', PAYLOAD)).rejects.toThrow(
      'ephemeris unavailable',
    )
  })
})

describe('[CreateMoodEntryUseCase] pattern dispatch independent of the AI-reflections toggle', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(NOW)
    resetSkyCache()
    userGetUniqueSpy.mockReset()
    moodEntryGetOneSpy.mockReset().mockResolvedValue(null)
    moodEntryCreateSpy.mockReset().mockImplementation(async (args) => createdRowFrom(args))
    getTransitSnapshotSpy.mockReset().mockImplementation(defaultTransitSnapshotImpl)
    getSkySpy.mockReset().mockImplementation((date: Date) => realGetSky(date))
    enqueueSpy.mockClear()
    dispatchInsightExecuteSpy.mockClear()
    dispatchPatternExecuteSpy.mockClear()
    refreshAwarenessExecuteSpy.mockClear()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given aiReflectionsEnabled is false, should still enqueue a pattern-only dispatch and skip AI insight dispatch entirely', async () => {
    userGetUniqueSpy.mockResolvedValue({
      ...USER_WITHOUT_BIRTH_PLACE,
      aiReflectionsEnabled: false,
      language: 'es',
    })

    await new CreateMoodEntryUseCase().execute('user-1', PAYLOAD)

    expect(dispatchPatternExecuteSpy).toHaveBeenCalledTimes(1)
    expect(dispatchPatternExecuteSpy).toHaveBeenCalledWith(
      expect.objectContaining({ userId: 'user-1', locale: 'es' }),
    )
    expect(dispatchInsightExecuteSpy).not.toHaveBeenCalled()
  })

  it('Given aiReflectionsEnabled is false and the user language is unsupported, should fall back to locale "en" for the pattern dispatch', async () => {
    userGetUniqueSpy.mockResolvedValue({
      ...USER_WITHOUT_BIRTH_PLACE,
      aiReflectionsEnabled: false,
      language: 'de',
    })

    await new CreateMoodEntryUseCase().execute('user-1', PAYLOAD)

    expect(dispatchPatternExecuteSpy).toHaveBeenCalledWith(
      expect.objectContaining({ userId: 'user-1', locale: 'en' }),
    )
  })

  it('Given aiReflectionsEnabled is true, should route through DispatchInsightUseCase (which owns its own pattern dispatch) and not double-enqueue the pattern-only path', async () => {
    userGetUniqueSpy.mockResolvedValue({
      ...USER_WITHOUT_BIRTH_PLACE,
      aiReflectionsEnabled: true,
      language: 'en',
    })

    await new CreateMoodEntryUseCase().execute('user-1', PAYLOAD)

    expect(dispatchInsightExecuteSpy).toHaveBeenCalledTimes(1)
    expect(dispatchPatternExecuteSpy).not.toHaveBeenCalled()
  })

  it('Given aiReflectionsEnabled is false, should refresh awareness for the entry local day after the pattern and leaning dispatches', async () => {
    userGetUniqueSpy.mockResolvedValue({
      ...USER_WITHOUT_BIRTH_PLACE,
      aiReflectionsEnabled: false,
      language: 'es',
    })

    await new CreateMoodEntryUseCase().execute('user-1', PAYLOAD)

    await vi.waitFor(() => expect(refreshAwarenessExecuteSpy).toHaveBeenCalledTimes(1))
    expect(refreshAwarenessExecuteSpy).toHaveBeenCalledWith(
      expect.objectContaining({ userId: 'user-1', localDay: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/) }),
    )
    expect(dispatchPatternExecuteSpy.mock.invocationCallOrder[0]).toBeLessThan(
      refreshAwarenessExecuteSpy.mock.invocationCallOrder[0]!,
    )
  })

  it('Given aiReflectionsEnabled is false, should not hand localDay to the pattern dispatch', async () => {
    userGetUniqueSpy.mockResolvedValue({
      ...USER_WITHOUT_BIRTH_PLACE,
      aiReflectionsEnabled: false,
      language: 'es',
    })

    await new CreateMoodEntryUseCase().execute('user-1', PAYLOAD)

    expect(dispatchPatternExecuteSpy).toHaveBeenCalledWith(expect.not.objectContaining({ localDay: expect.anything() }))
  })

  it('Given aiReflectionsEnabled is true, should leave the awareness refresh to the insight dispatch', async () => {
    userGetUniqueSpy.mockResolvedValue({
      ...USER_WITHOUT_BIRTH_PLACE,
      aiReflectionsEnabled: true,
      language: 'en',
    })

    await new CreateMoodEntryUseCase().execute('user-1', PAYLOAD)

    expect(refreshAwarenessExecuteSpy).not.toHaveBeenCalled()
  })
})

describe('[CreateMoodEntryUseCase] astrology capability forwarded to the save-time dispatch', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(NOW)
    resetSkyCache()
    userGetUniqueSpy.mockReset().mockResolvedValue({
      ...USER_WITHOUT_BIRTH_PLACE,
      aiReflectionsEnabled: true,
      language: 'en',
    })
    moodEntryGetOneSpy.mockReset().mockResolvedValue(null)
    moodEntryCreateSpy.mockReset().mockImplementation(async (args) => createdRowFrom(args))
    getTransitSnapshotSpy.mockReset().mockImplementation(defaultTransitSnapshotImpl)
    getSkySpy.mockReset().mockImplementation((date: Date) => realGetSky(date))
    enqueueSpy.mockClear()
    dispatchInsightExecuteSpy.mockClear()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  const dispatchedInput = (): { kind?: string; astrologyCapable?: boolean } =>
    (dispatchInsightExecuteSpy.mock.calls[0] as unknown as [{ kind?: string; astrologyCapable?: boolean }])[0]

  const withReflection = { ...PAYLOAD, reflection: 'a calm day' }
  const withoutReflection = { ...PAYLOAD, reflection: '' }

  it.each([
    ['reflection', withReflection, undefined],
    ['mindset', withoutReflection, 'mindset'],
  ] as const)(
    'Given a %s save from a client with no header, should forward astrologyCapable=true exactly as the default',
    async (_label, payload, kind) => {
      await new CreateMoodEntryUseCase().execute('user-1', payload)

      expect(dispatchedInput().astrologyCapable).toBe(true)
      expect(dispatchedInput().kind).toBe(kind)
    },
  )

  it.each([
    ['reflection', withReflection],
    ['mindset', withoutReflection],
  ] as const)(
    'Given a %s save from a client declaring astrology, should forward astrologyCapable=true',
    async (_label, payload) => {
      await new CreateMoodEntryUseCase().execute('user-1', payload, undefined, undefined, true)

      expect(dispatchedInput().astrologyCapable).toBe(true)
    },
  )

  it.each([
    ['reflection', withReflection],
    ['mindset', withoutReflection],
  ] as const)(
    'Given a %s save from a client that does not declare astrology, should forward astrologyCapable=false',
    async (_label, payload) => {
      await new CreateMoodEntryUseCase().execute('user-1', payload, undefined, undefined, false)

      expect(dispatchedInput().astrologyCapable).toBe(false)
    },
  )
})

describe('[CreateMoodEntryUseCase] self-harm screening persistence', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(NOW)
    resetSkyCache()
    userGetUniqueSpy.mockReset().mockResolvedValue({
      ...USER_WITHOUT_BIRTH_PLACE,
      aiReflectionsEnabled: true,
      language: 'en',
    })
    moodEntryGetOneSpy.mockReset().mockResolvedValue(null)
    moodEntryCreateSpy.mockReset().mockImplementation(async (args) => createdRowFrom(args))
    moodEntryUpdateSpy.mockReset().mockResolvedValue(undefined)
    getTransitSnapshotSpy.mockReset().mockImplementation(defaultTransitSnapshotImpl)
    getSkySpy.mockReset().mockImplementation((date: Date) => realGetSky(date))
    enqueueSpy.mockClear()
    dispatchInsightExecuteSpy.mockClear()
    dispatchPatternExecuteSpy.mockClear()
    refreshAwarenessExecuteSpy.mockClear()
    screenSelfHarmSpy.mockReset().mockResolvedValue(false)
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given the reflection is flagged, should persist safetyFlag on the row, return safetyFlag true, and skip insight dispatch', async () => {
    screenSelfHarmSpy.mockResolvedValue(true)

    const result = await new CreateMoodEntryUseCase().execute('user-1', PAYLOAD)

    expect(moodEntryUpdateSpy).toHaveBeenCalledTimes(1)
    expect(moodEntryUpdateSpy).toHaveBeenCalledWith({
      where: { id: 'entry-1' },
      data: { safetyFlag: true },
    })
    expect(result.safetyFlag).toBe(true)
    expect(dispatchInsightExecuteSpy).not.toHaveBeenCalled()
  })

  it('Given the reflection is not flagged, should not persist safetyFlag, omit it from the response, and enqueue insight dispatch', async () => {
    const result = await new CreateMoodEntryUseCase().execute('user-1', PAYLOAD)

    expect(moodEntryUpdateSpy).not.toHaveBeenCalled()
    expect('safetyFlag' in result).toBe(false)
    expect(dispatchInsightExecuteSpy).toHaveBeenCalledTimes(1)
  })
})

describe('[CreateMoodEntryUseCase] moonPhase server fallback', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(NOW)
    resetSkyCache()
    userGetUniqueSpy.mockReset().mockResolvedValue(USER_WITHOUT_BIRTH_PLACE)
    moodEntryGetOneSpy.mockReset().mockResolvedValue(null)
    moodEntryCreateSpy.mockReset().mockImplementation(async (args) => createdRowFrom(args))
    getTransitSnapshotSpy.mockReset().mockImplementation(defaultTransitSnapshotImpl)
    getSkySpy.mockReset().mockImplementation((date: Date) => realGetSky(date))
    enqueueSpy.mockClear()
    dispatchInsightExecuteSpy.mockClear()
    dispatchPatternExecuteSpy.mockClear()
    refreshAwarenessExecuteSpy.mockClear()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it("Given the client omits moonPhase and the server's own ephemeris is healthy, should fill moonPhase from the server's snapshot rather than storing null", async () => {
    const result = await new CreateMoodEntryUseCase().execute('user-1', PAYLOAD)

    const createArgs = moodEntryCreateSpy.mock.calls[0]?.[0] as {
      data: { moonPhase: unknown }
    }
    expect(createArgs.data.moonPhase).not.toBe(Prisma.DbNull)
    expect(createArgs.data.moonPhase).not.toBeNull()
    expect(createArgs.data.moonPhase).toMatchObject({
      phase: expect.any(String),
      illumination: expect.any(Number),
    })
    expect(result).toBeDefined()
  })

  it('Given the client sends its own moonPhase, should store it verbatim and never call into the server ephemeris for it', async () => {
    const clientMoonPhase = { phase: 'waningCrescent', illumination: 0.12, age: 24 }

    await new CreateMoodEntryUseCase().execute('user-1', {
      ...PAYLOAD,
      moonPhase: clientMoonPhase,
    })

    const createArgs = moodEntryCreateSpy.mock.calls[0]?.[0] as {
      data: { moonPhase: unknown }
    }
    expect(createArgs.data.moonPhase).toEqual(clientMoonPhase)
  })

  it('Given the client omits moonPhase and the server ephemeris is also degraded, should persist DbNull rather than a fabricated phase', async () => {
    getSkySpy.mockReturnValue({
      moonPhase: { phase: 'new', illumination: 0, age: 0, waxing: true },
      sun: {},
      moon: {},
      degraded: true,
    })

    await new CreateMoodEntryUseCase().execute('user-1', PAYLOAD)

    const createArgs = moodEntryCreateSpy.mock.calls[0]?.[0] as {
      data: { moonPhase: unknown }
    }
    expect(createArgs.data.moonPhase).toBe(Prisma.DbNull)
  })
})

describe('[CreateMoodEntryUseCase] resumesThreadId', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(NOW)
    userGetUniqueSpy.mockReset().mockResolvedValue({
      ...USER_WITHOUT_BIRTH_PLACE,
      aiReflectionsEnabled: false,
      language: 'en',
    })
    moodEntryGetOneSpy.mockReset().mockResolvedValue(null)
    moodEntryCreateSpy.mockReset().mockImplementation(async (args) => createdRowFrom(args))
    resumeThreadExecuteSpy.mockReset()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given no resumesThreadId, should not touch threads (old builds)', async () => {
    await new CreateMoodEntryUseCase().execute('user-1', PAYLOAD)

    expect(resumeThreadExecuteSpy).not.toHaveBeenCalled()
  })

  it('Given a resumesThreadId, should resume it for the caller against the new entry', async () => {
    resumeThreadExecuteSpy.mockResolvedValue({ label: 'the move' })

    await new CreateMoodEntryUseCase().execute('user-1', { ...PAYLOAD, resumesThreadId: 'thread-1' })

    expect(resumeThreadExecuteSpy).toHaveBeenCalledWith('user-1', 'thread-1', 'entry-1')
  })

  it('Given a foreign or inactive thread, should create the entry unchanged', async () => {
    resumeThreadExecuteSpy.mockResolvedValue(null)

    const created = await new CreateMoodEntryUseCase().execute('user-1', { ...PAYLOAD, resumesThreadId: 'thread-9' })

    expect(created.id).toBe('entry-1')
  })

  it('Given resuming throws, should still create the entry', async () => {
    resumeThreadExecuteSpy.mockRejectedValue(new Error('db down'))

    const created = await new CreateMoodEntryUseCase().execute('user-1', { ...PAYLOAD, resumesThreadId: 'thread-1' })

    expect(created.id).toBe('entry-1')
  })
})
