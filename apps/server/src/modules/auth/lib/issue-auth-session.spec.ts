import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('../../../services/auth/jwt', () => ({
  signAccessToken: vi.fn(async () => 'access-token'),
  signRefreshToken: vi.fn(() => ({ token: 'refresh-token', hash: 'refresh-hash' })),
}))

const userUpdate = vi.hoisted(() => vi.fn(async () => ({})))

const sessionCreate = vi.hoisted(() => vi.fn(async () => ({})))
const entryCount = vi.hoisted(() => vi.fn(async () => 0))

vi.mock('../repositories/session.repository', () => ({
  SessionRepository: class {
    transaction = async (callback: (tx: unknown) => Promise<unknown>) =>
      callback({ session: { create: sessionCreate }, user: { update: userUpdate } })
  },
}))

vi.mock('../../mood-entry/repositories/mood-entry.repository', () => ({
  MoodEntryRepository: class {
    count = entryCount
  },
}))

const { issueAuthSession } = await import('./issue-auth-session')

const userRow = {
  id: 'user-1',
  email: 'user@example.com',
  language: 'en',
  theme: 'dark',
  createdAt: new Date('2026-01-01T00:00:00.000Z'),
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
  resurfacingEnabled: true,
  astrologyEnabled: true,
  isPremium: false,
  trialEndsAt: null,
  tokenVersion: 1,
  reflectionLens: 'gestalt',
} as never

beforeEach(() => {
  userUpdate.mockClear()
  sessionCreate.mockClear()
  entryCount.mockClear()
})

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('[issueAuthSession]', () => {
  it('Given a successful authentication, should persist the actual sign-in timestamp', async () => {
    await issueAuthSession(userRow)
    expect(userUpdate).toHaveBeenCalledWith({
      where: { id: 'user-1' },
      data: { lastSignedInAt: expect.any(Date) },
    })
  })

  it('Given no QUESTIONS_ENABLED, should hand the client questionsEnabled: false at sign-in — the surface that decides onboarding reads it from here', async () => {
    vi.stubEnv('QUESTIONS_ENABLED', undefined)

    const session = await issueAuthSession(userRow)

    expect(session.user.questionsEnabled).toBe(false)
  })

  it('Given QUESTIONS_ENABLED is lit, should hand the client questionsEnabled: true at sign-in', async () => {
    vi.stubEnv('QUESTIONS_ENABLED', 'true')

    const session = await issueAuthSession(userRow)

    expect(session.user.questionsEnabled).toBe(true)
  })
})
