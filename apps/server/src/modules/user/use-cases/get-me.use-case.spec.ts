import { FormatRegistry } from '@sinclair/typebox'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
FormatRegistry.Set('date-time', (value) => ISO_DATE_TIME.test(value))
FormatRegistry.Set('date', (value) => ISO_DATE.test(value))
FormatRegistry.Set('email', (value) => EMAIL.test(value))

const getUniqueSpy = vi.fn()
const countSpy = vi.fn()
const paywallEnabledMock = vi.fn(() => false)

vi.mock('../../auth/repositories/user.repository', () => ({
  UserRepository: class {
    getUnique = getUniqueSpy
  },
}))

vi.mock('../../mood-entry/repositories/mood-entry.repository', () => ({
  MoodEntryRepository: class {
    count = countSpy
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

const { GetMeUseCase } = await import('./get-me.use-case')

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
  trialEndsAt: null,
}

describe('[GetMeUseCase]', () => {
  beforeEach(() => {
    getUniqueSpy.mockReset()
    countSpy.mockReset().mockResolvedValue(0)
    paywallEnabledMock.mockReset().mockReturnValue(false)
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('Given the paywall kill switch is off, should report paywallEnabled: false on the profile', async () => {
    getUniqueSpy.mockResolvedValueOnce(baseUserRow)

    const result = await new GetMeUseCase().execute(USER_ID)

    expect(result?.paywallEnabled).toBe(false)
  })

  it('Given the paywall kill switch is on, should report paywallEnabled: true on the profile', async () => {
    paywallEnabledMock.mockReturnValue(true)
    getUniqueSpy.mockResolvedValueOnce(baseUserRow)

    const result = await new GetMeUseCase().execute(USER_ID)

    expect(result?.paywallEnabled).toBe(true)
  })

  it('Given no QUESTIONS_ENABLED on the server, should report questionsEnabled: false — the client learns the feature is dark from the profile it already reads', async () => {
    vi.stubEnv('QUESTIONS_ENABLED', undefined)
    getUniqueSpy.mockResolvedValueOnce(baseUserRow)

    const result = await new GetMeUseCase().execute(USER_ID)

    expect(result?.questionsEnabled).toBe(false)
  })

  it('Given QUESTIONS_ENABLED is lit, should report questionsEnabled: true', async () => {
    vi.stubEnv('QUESTIONS_ENABLED', 'true')
    getUniqueSpy.mockResolvedValueOnce(baseUserRow)

    const result = await new GetMeUseCase().execute(USER_ID)

    expect(result?.questionsEnabled).toBe(true)
  })

  it('Given no matching user, should return null without evaluating the paywall flag', async () => {
    getUniqueSpy.mockResolvedValueOnce(null)

    await expect(new GetMeUseCase().execute(USER_ID)).rejects.toMatchObject({
      code: 'USER_NOT_FOUND',
    })
  })

  it('Given isPremium false and an active trial, should report isPremium: true and surface trialEndsAt', async () => {
    const trialEndsAt = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000)
    getUniqueSpy.mockResolvedValueOnce({ ...baseUserRow, isPremium: false, trialEndsAt })

    const result = await new GetMeUseCase().execute(USER_ID)

    expect(result?.isPremium).toBe(true)
    expect(result?.trialEndsAt).toBe(trialEndsAt.toISOString())
  })

  it('Given isPremium false and an expired trial, should report isPremium: false', async () => {
    const trialEndsAt = new Date(Date.now() - 24 * 60 * 60 * 1000)
    getUniqueSpy.mockResolvedValueOnce({ ...baseUserRow, isPremium: false, trialEndsAt })

    const result = await new GetMeUseCase().execute(USER_ID)

    expect(result?.isPremium).toBe(false)
    expect(result?.trialEndsAt).toBe(trialEndsAt.toISOString())
  })



  it('Given the account holds entries, should report entryCount on the profile', async () => {
    getUniqueSpy.mockResolvedValueOnce(baseUserRow)
    countSpy.mockResolvedValueOnce(412)

    const result = await new GetMeUseCase().execute(USER_ID)

    expect(result?.entryCount).toBe(412)
    expect(countSpy).toHaveBeenCalledWith({ where: { userId: USER_ID } })
  })

  it('Given an account that has never checked in, should report entryCount: 0', async () => {
    getUniqueSpy.mockResolvedValueOnce(baseUserRow)
    countSpy.mockResolvedValueOnce(0)

    const result = await new GetMeUseCase().execute(USER_ID)

    expect(result?.entryCount).toBe(0)
  })

  it('Given a stored neo-spiritual reflectionLens, should encode it', async () => {
    getUniqueSpy.mockResolvedValueOnce({ ...baseUserRow, reflectionLens: 'neo-spiritual' })

    const result = await new GetMeUseCase().execute(USER_ID)

    expect(result?.reflectionLens).toBe('neo-spiritual')
  })

  it('Given a pre-migration row with no reflectionLens, should encode gestalt rather than throw', async () => {
    getUniqueSpy.mockResolvedValueOnce(baseUserRow)

    const result = await new GetMeUseCase().execute(USER_ID)

    expect(result?.reflectionLens).toBe('gestalt')
  })
})
