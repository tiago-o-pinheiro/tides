import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

const moodGetUniqueMock = vi.fn()
const userGetUniqueMock = vi.fn()
const assembleMindsetTokensMock = vi.fn()
const dispatchDailyMock = vi.fn()
const dispatchMindsetMock = vi.fn()
const dispatchPatternExecuteMock = vi.fn()
const dispatchLeaningExecuteMock = vi.fn()
const resolveMoonRecurrenceExecuteMock = vi.fn()
const dispatchWeeklyExecuteMock = vi.fn()

vi.mock('../../mood-entry/repositories/mood-entry.repository', () => ({
  MoodEntryRepository: class {
    getUnique = moodGetUniqueMock
  },
}))

vi.mock('../../auth/repositories/user.repository', () => ({
  UserRepository: class {
    getUnique = userGetUniqueMock
  },
}))

vi.mock('./assemble-mindset-tokens', async () => {
  const actual = await vi.importActual<typeof import('./assemble-mindset-tokens')>(
    './assemble-mindset-tokens',
  )
  return {
    ...actual,
    assembleMindsetTokens: assembleMindsetTokensMock,
  }
})

vi.mock('./_dispatch-daily', () => ({ dispatchDaily: dispatchDailyMock }))
vi.mock('./_dispatch-mindset', () => ({ dispatchMindset: dispatchMindsetMock }))

vi.mock('./dispatch-pattern-if-due.use-case', () => ({
  DispatchPatternIfDueUseCase: class {
    execute = dispatchPatternExecuteMock
  },
}))

vi.mock('./dispatch-leaning-if-due.use-case', () => ({
  DispatchLeaningIfDueUseCase: class {
    execute = dispatchLeaningExecuteMock
  },
}))

vi.mock('./resolve-moon-recurrence.use-case', () => ({
  ResolveMoonRecurrenceUseCase: class {
    execute = resolveMoonRecurrenceExecuteMock
  },
}))

vi.mock('./dispatch-weekly-if-due.use-case', () => ({
  DispatchWeeklyIfDueUseCase: class {
    execute = dispatchWeeklyExecuteMock
  },
}))

const { DispatchInsightUseCase } = await import('./dispatch-insight.use-case')

const ENTRY = {
  id: 'entry-1',
  intensity: 3,
  moodSlot: 2,
  descriptor: 'sereno',
  reflection: 'the day settled early',
  capturedAt: new Date('2026-08-14T19:00:00.000Z'),
  moonPhase: { phase: 'waxing-crescent', illumination: 0.3 },
  astroSnapshot: null,
  weatherSnapshot: null,
}

const freeUserFullBirthData = (): Record<string, unknown> => ({
  language: 'en',
  isPremium: false,
  trialEndsAt: null,
  foundingMember: false,
  reflectionLens: 'gestalt',
  astrologyEnabled: true,
  aiReflectionsEnabled: true,
  natalChart: null,
  birthDate: new Date('1990-01-01T00:00:00.000Z'),
  birthTime: '12:00',
  birthPlaceLat: 41.38,
  birthPlaceLng: 2.17,
  locationLat: null,
  locationLng: null,
})

const dispatch = async (kind: 'reflection' | 'mindset' = 'reflection'): Promise<void> => {
  await new DispatchInsightUseCase().execute({
    moodEntryId: 'entry-1',
    userId: 'user-1',
    kind,
  })
}

beforeEach(() => {
  moodGetUniqueMock.mockReset().mockResolvedValue(ENTRY)
  userGetUniqueMock.mockReset()
  assembleMindsetTokensMock.mockReset().mockReturnValue({
    locale: 'en',
    timeOfDay: 'evening',
    moodWord: 'sereno',
    moodIntensity: 3,
    lead: 'weather',
    lifeArea: null,
    phaseTone: null,
    weather: null,
    moonTheme: null,
    moonTexture: null,
  })
  dispatchDailyMock.mockReset().mockResolvedValue(undefined)
  dispatchMindsetMock.mockReset().mockResolvedValue(undefined)
  dispatchPatternExecuteMock.mockReset().mockResolvedValue(undefined)
  dispatchLeaningExecuteMock.mockReset().mockResolvedValue(undefined)
  resolveMoonRecurrenceExecuteMock.mockReset().mockResolvedValue(undefined)
  dispatchWeeklyExecuteMock.mockReset().mockResolvedValue(undefined)
  vi.stubEnv('TIDES_PLUS_FREE_WHILE_SMALL', 'true')
})

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('[DispatchInsightUseCase] TIDES_PLUS_FREE_WHILE_SMALL is on', () => {
  it('Given a user with isPremium false, no trial, no founding-member flag, and full birth data, should resolve the full mindset tier — nobody is served half-depth while everything is free', async () => {
    userGetUniqueMock.mockResolvedValue(freeUserFullBirthData())

    await dispatch('reflection')

    const call = assembleMindsetTokensMock.mock.calls[0]![0] as { tier: string }
    expect(call.tier).toBe('full')
  })
})
