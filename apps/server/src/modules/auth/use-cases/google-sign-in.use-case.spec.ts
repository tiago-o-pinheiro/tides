import { LEGAL_DOCUMENTS_VERSION } from '@tides/models'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { FormatRegistry } from '@sinclair/typebox'

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
FormatRegistry.Set('date-time', (value) => ISO_DATE_TIME.test(value))
FormatRegistry.Set('date', (value) => ISO_DATE.test(value))
FormatRegistry.Set('email', (value) => EMAIL.test(value))

const txFindUniqueMock = vi.fn()
const txUpdateMock = vi.fn()
const txCreateMock = vi.fn()
const txEmailAuthTokenDeleteManyMock = vi.fn(async () => ({ count: 0 }))
const txEmailAuthTokenFindFirstMock = vi.fn(async () => null as Record<string, unknown> | null)
const txSessionDeleteManyMock = vi.fn(async () => ({ count: 0 }))
const sessionCreateMock = vi.fn(async () => ({}))
const verifyGoogleIdTokenMock = vi.fn()
const signAccessTokenMock = vi.fn(async () => 'access-token')
const signRefreshTokenMock = vi.fn(() => ({ token: 'refresh-token', hash: 'refresh-hash' }))
const paywallEnabledMock = vi.fn(() => false)
const freeWhileSmallMock = vi.fn(() => false)
const enqueueMemoryBackfillMock = vi.fn(async (_userId: string, _trigger: string) => {})

vi.mock('../../../services/memory-backfill/memory-backfill', () => ({
  enqueueMemoryBackfill: (userId: string, trigger: string) => enqueueMemoryBackfillMock(userId, trigger),
}))

vi.mock('../repositories/user.repository', () => ({
  UserRepository: class {
    transaction = async (fn: (tx: unknown) => Promise<unknown>) =>
      fn({
        user: {
          findUnique: txFindUniqueMock,
          update: txUpdateMock,
          create: txCreateMock,
        },
        emailAuthToken: {
          deleteMany: txEmailAuthTokenDeleteManyMock,
          findFirst: txEmailAuthTokenFindFirstMock,
        },
        session: { deleteMany: txSessionDeleteManyMock },
      })
  },
}))

vi.mock('../repositories/session.repository', () => ({
  SessionRepository: class {
    transaction = async (callback: (tx: unknown) => Promise<unknown>) =>
      callback({
        session: { create: sessionCreateMock },
        user: { update: vi.fn(async () => ({})) },
      })
  },
}))

vi.mock('../../mood-entry/repositories/mood-entry.repository', () => ({
  MoodEntryRepository: class {
    count = vi.fn(async () => 0)
  },
}))

vi.mock('../../../services/auth/google', () => ({
  verifyGoogleIdToken: verifyGoogleIdTokenMock,
}))

vi.mock('../../../services/auth/jwt', () => ({
  signAccessToken: signAccessTokenMock,
  signRefreshToken: signRefreshTokenMock,
}))

vi.mock('../../../services/tides-plus/config', async () => {
  const actual = await vi.importActual<
    typeof import('../../../services/tides-plus/config')
  >('../../../services/tides-plus/config')
  return {
    ...actual,
    tidesPlusConfig: {
      ...actual.tidesPlusConfig,
      paywallEnabled: paywallEnabledMock,
      freeWhileSmall: freeWhileSmallMock,
    },
  }
})

const { GoogleSignInUseCase } = await import('./google-sign-in.use-case')

const IDENTITY = {
  googleId: 'google-1',
  email: 'user@example.com',
  emailVerified: true,
  name: 'User',
}

const baseRow = {
  id: 'user-1',
  email: IDENTITY.email,
  googleId: IDENTITY.googleId,
  language: 'en',
  theme: 'dark',
  tokenVersion: 0,
  createdAt: new Date('2026-07-14T00:00:00.000Z'),
  updatedAt: new Date('2026-07-14T00:00:00.000Z'),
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

describe('[GoogleSignInUseCase]', () => {
  beforeEach(() => {
    txFindUniqueMock.mockReset()
    txUpdateMock.mockReset()
    txCreateMock.mockReset()
    txEmailAuthTokenDeleteManyMock.mockReset().mockResolvedValue({ count: 0 })
    txEmailAuthTokenFindFirstMock.mockReset().mockResolvedValue(null)
    txSessionDeleteManyMock.mockReset().mockResolvedValue({ count: 0 })
    sessionCreateMock.mockReset().mockResolvedValue({})
    verifyGoogleIdTokenMock.mockReset().mockResolvedValue(IDENTITY)
    signAccessTokenMock.mockReset().mockResolvedValue('access-token')
    signRefreshTokenMock.mockReset().mockReturnValue({ token: 'refresh-token', hash: 'refresh-hash' })
    paywallEnabledMock.mockReset().mockReturnValue(false)
    freeWhileSmallMock.mockReset().mockReturnValue(false)
    enqueueMemoryBackfillMock.mockReset().mockResolvedValue(undefined)
  })

  it('Given a legacy Catalan locale on sign-up, should persist Spanish', async () => {
    txFindUniqueMock.mockResolvedValueOnce(null).mockResolvedValueOnce(null)
    txCreateMock.mockImplementationOnce(async ({ data }: { data: Record<string, unknown> }) => ({
      ...baseRow,
      ...data,
    }))

    await new GoogleSignInUseCase().execute({ idToken: 'token', locale: 'ca' })

    expect(txCreateMock).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ language: 'es' }) }),
    )
  })

  it('Given a brand-new account, should grant a 14-day trial ending ~14 days after createdAt', async () => {
    txFindUniqueMock.mockResolvedValueOnce(null) // by googleId
    txFindUniqueMock.mockResolvedValueOnce(null) // by email
    txCreateMock.mockImplementationOnce(async ({ data }: { data: Record<string, unknown> }) => ({
      ...baseRow,
      trialEndsAt: data.trialEndsAt as Date,
    }))

    const result = await new GoogleSignInUseCase().execute({ idToken: 'token' })

    expect(txCreateMock).toHaveBeenCalledTimes(1)
    const createArgs = txCreateMock.mock.calls[0]?.[0] as { data: Record<string, unknown> }
    const grantedTrialEndsAt = createArgs.data.trialEndsAt as Date
    const expectedTrialEndsAtMs = Date.now() + 14 * 24 * 60 * 60 * 1000
    expect(Math.abs(grantedTrialEndsAt.getTime() - expectedTrialEndsAtMs)).toBeLessThan(5000)
    expect(result.user.isPremium).toBe(true)
    expect(result.user.trialEndsAt).not.toBeNull()
    expect(createArgs.data.foundingMember).toBe(false)
  })

  it('Given a brand-new account, should stamp the current Terms version at creation', async () => {
    txFindUniqueMock.mockResolvedValueOnce(null)
    txFindUniqueMock.mockResolvedValueOnce(null)
    txCreateMock.mockImplementationOnce(async ({ data }: { data: Record<string, unknown> }) => ({ ...baseRow, ...data }))

    await new GoogleSignInUseCase().execute({ idToken: 'token' })

    const { data } = txCreateMock.mock.calls[0]?.[0] as { data: Record<string, unknown> }
    expect(data.termsAcceptedVersion).toBe(LEGAL_DOCUMENTS_VERSION)
    expect(data.termsAcceptedAt).toBeInstanceOf(Date)
  })

  it('Given Tides+ is free while small, should create the Google user with no trialEndsAt', async () => {
    freeWhileSmallMock.mockReturnValue(true)
    txFindUniqueMock.mockResolvedValueOnce(null) // by googleId
    txFindUniqueMock.mockResolvedValueOnce(null) // by email
    txCreateMock.mockImplementationOnce(async ({ data }: { data: Record<string, unknown> }) => ({
      ...baseRow,
      trialEndsAt: data.trialEndsAt as Date | null,
    }))

    const result = await new GoogleSignInUseCase().execute({ idToken: 'token' })

    const createArgs = txCreateMock.mock.calls[0]?.[0] as { data: Record<string, unknown> }
    expect(createArgs.data.trialEndsAt).toBeNull()
    expect(createArgs.data.foundingMember).toBe(true)
    expect(result.user.trialEndsAt).toBeNull()
  })

  it('Given an existing account found by googleId, should not touch trialEndsAt', async () => {
    txFindUniqueMock.mockResolvedValueOnce({ ...baseRow, trialEndsAt: null })

    await new GoogleSignInUseCase().execute({ idToken: 'token' })

    expect(txCreateMock).not.toHaveBeenCalled()
    expect(txUpdateMock).not.toHaveBeenCalled()
  })

  it('Given a row predating the reflectionLens column, should encode the auth session user with reflectionLens: gestalt', async () => {
    txFindUniqueMock.mockResolvedValueOnce({ ...baseRow, trialEndsAt: null })

    const result = await new GoogleSignInUseCase().execute({ idToken: 'token' })

    expect(result.user.reflectionLens).toBe('gestalt')
  })

  it('Given a stored reflectionLens, should carry it through the auth session encode site', async () => {
    txFindUniqueMock.mockResolvedValueOnce({
      ...baseRow,
      trialEndsAt: null,
      reflectionLens: 'psychoanalysis',
    })

    const result = await new GoogleSignInUseCase().execute({ idToken: 'token' })

    expect(result.user.reflectionLens).toBe('psychoanalysis')
  })

  it('Given an existing account found by email (googleId link), should update only googleId and leave trialEndsAt untouched', async () => {
    freeWhileSmallMock.mockReturnValue(true)
    txFindUniqueMock.mockResolvedValueOnce(null) // by googleId
    txFindUniqueMock.mockResolvedValueOnce({ ...baseRow, googleId: null, trialEndsAt: null, foundingMember: false }) // by email
    txUpdateMock.mockImplementationOnce(async () => ({ ...baseRow, trialEndsAt: null }))

    await new GoogleSignInUseCase().execute({ idToken: 'token' })

    expect(txUpdateMock).toHaveBeenCalledTimes(1)
    const updateArgs = txUpdateMock.mock.calls[0]?.[0] as { data: Record<string, unknown> }
    expect(updateArgs.data).toEqual({ googleId: IDENTITY.googleId })
    expect(txCreateMock).not.toHaveBeenCalled()
  })

  it('Given an unverified Google email matching an existing account, should refuse the merge and leave the row untouched', async () => {
    verifyGoogleIdTokenMock.mockResolvedValue({ ...IDENTITY, emailVerified: false })
    txFindUniqueMock.mockResolvedValueOnce(null) // by googleId
    txFindUniqueMock.mockResolvedValueOnce({ ...baseRow, googleId: null, appleId: 'apple-1' }) // by email
    txUpdateMock.mockResolvedValue({ ...baseRow, googleId: IDENTITY.googleId })

    await expect(new GoogleSignInUseCase().execute({ idToken: 'token' })).rejects.toMatchObject({
      code: 'GOOGLE_EMAIL_UNVERIFIED',
      statusCode: 401,
    })

    expect(txUpdateMock).not.toHaveBeenCalled()
    expect(txCreateMock).not.toHaveBeenCalled()
    expect(sessionCreateMock).not.toHaveBeenCalled()
  })

  it('Given an identity carrying no email_verified answer at all, should refuse the merge rather than read absence as verified', async () => {
    const withoutClaim: Record<string, unknown> = { ...IDENTITY }
    delete withoutClaim.emailVerified
    verifyGoogleIdTokenMock.mockResolvedValue(withoutClaim)
    txFindUniqueMock.mockResolvedValueOnce(null) // by googleId
    txFindUniqueMock.mockResolvedValueOnce({ ...baseRow, googleId: null }) // by email
    txUpdateMock.mockResolvedValue({ ...baseRow, googleId: IDENTITY.googleId })

    await expect(new GoogleSignInUseCase().execute({ idToken: 'token' })).rejects.toMatchObject({
      code: 'GOOGLE_EMAIL_UNVERIFIED',
    })

    expect(txUpdateMock).not.toHaveBeenCalled()
  })

  it('Given an unverified Google email matching no existing account, should still create the account', async () => {
    verifyGoogleIdTokenMock.mockResolvedValue({ ...IDENTITY, emailVerified: false })
    txFindUniqueMock.mockResolvedValueOnce(null) // by googleId
    txFindUniqueMock.mockResolvedValueOnce(null) // by email
    txCreateMock.mockImplementationOnce(async () => baseRow)

    await new GoogleSignInUseCase().execute({ idToken: 'token' })

    expect(txCreateMock).toHaveBeenCalledTimes(1)
    expect(txUpdateMock).not.toHaveBeenCalled()
  })

  describe('memory backfill trigger (G1)', () => {
    it('Given a brand-new account, should enqueue a trial-start backfill for that user', async () => {
      txFindUniqueMock.mockResolvedValueOnce(null) // by googleId
      txFindUniqueMock.mockResolvedValueOnce(null) // by email
      txCreateMock.mockImplementationOnce(async () => baseRow)

      await new GoogleSignInUseCase().execute({ idToken: 'token' })

      expect(enqueueMemoryBackfillMock).toHaveBeenCalledWith(baseRow.id, 'trial-start')
    })

    it('Given an existing account found by googleId, should never enqueue a backfill', async () => {
      txFindUniqueMock.mockResolvedValueOnce({ ...baseRow, trialEndsAt: null })

      await new GoogleSignInUseCase().execute({ idToken: 'token' })

      expect(enqueueMemoryBackfillMock).not.toHaveBeenCalled()
    })

    it('Given an existing account merged by email, should never enqueue a backfill', async () => {
      txFindUniqueMock.mockResolvedValueOnce(null) // by googleId
      txFindUniqueMock.mockResolvedValueOnce({ ...baseRow, googleId: null }) // by email
      txUpdateMock.mockResolvedValue({ ...baseRow, googleId: IDENTITY.googleId })

      await new GoogleSignInUseCase().execute({ idToken: 'token' })

      expect(enqueueMemoryBackfillMock).not.toHaveBeenCalled()
    })

    it('Given the backfill enqueue never resolves, should still resolve execute() (never awaited)', async () => {
      txFindUniqueMock.mockResolvedValueOnce(null) // by googleId
      txFindUniqueMock.mockResolvedValueOnce(null) // by email
      txCreateMock.mockImplementationOnce(async () => baseRow)
      enqueueMemoryBackfillMock.mockReturnValue(new Promise(() => {}))

      await expect(new GoogleSignInUseCase().execute({ idToken: 'token' })).resolves.toBeDefined()
    })
  })

  describe('account takeover via an unconfirmed email registration', () => {
    const attackerRow = {
      ...baseRow,
      foundingMember: false,
      googleId: null,
      appleId: null,
      passwordHash: null,
      passwordUpdatedAt: null,
      emailVerifiedAt: null,
      trialEndsAt: null,
    }

    const pendingRegistration = { ...attackerRow, emailRegistrationStartedAt: new Date() }

    it('Given a row holding a pending email registration, should take it over: clear the password, drop its codes, and end every session', async () => {
      freeWhileSmallMock.mockReturnValue(true)
      txFindUniqueMock.mockResolvedValueOnce(null) // by googleId
      txFindUniqueMock.mockResolvedValueOnce(pendingRegistration) // by email
      txUpdateMock.mockImplementation(async ({ data }: { data: Record<string, unknown> }) => ({
        ...pendingRegistration,
        ...data,
      }))

      await new GoogleSignInUseCase().execute({ idToken: 'token' })

      const updateArgs = txUpdateMock.mock.calls[0]?.[0] as { data: Record<string, unknown> }
      expect(updateArgs.data).toEqual({
        googleId: IDENTITY.googleId,
        passwordHash: null,
        passwordUpdatedAt: null,
        emailRegistrationStartedAt: null,
        tokenVersion: { increment: 1 },
      })
      expect(txEmailAuthTokenDeleteManyMock).toHaveBeenCalledWith({
        where: { userId: attackerRow.id },
      })
      expect(txSessionDeleteManyMock).toHaveBeenCalledWith({
        where: { userId: attackerRow.id },
      })
    })

    it('Given a row whose address was already confirmed, should link normally and leave the password alone', async () => {
      const confirmedRow = {
        ...attackerRow,
        passwordHash: 'scrypt$65536$8$1$c2FsdA$aGFzaA',
        emailVerifiedAt: new Date('2026-09-14T00:10:00.000Z'),
      }
      txFindUniqueMock.mockResolvedValueOnce(null) // by googleId
      txFindUniqueMock.mockResolvedValueOnce(confirmedRow) // by email
      txUpdateMock.mockImplementation(async ({ data }: { data: Record<string, unknown> }) => ({
        ...confirmedRow,
        ...data,
      }))

      await new GoogleSignInUseCase().execute({ idToken: 'token' })

      const updateArgs = txUpdateMock.mock.calls[0]?.[0] as { data: Record<string, unknown> }
      expect(updateArgs.data).toEqual({ googleId: IDENTITY.googleId })
      expect(txEmailAuthTokenDeleteManyMock).not.toHaveBeenCalled()
      expect(txSessionDeleteManyMock).not.toHaveBeenCalled()
    })

    it('Given Google has not verified the email, should refuse before any takeover can happen', async () => {
      verifyGoogleIdTokenMock.mockResolvedValue({ ...IDENTITY, emailVerified: false })
      txFindUniqueMock.mockResolvedValueOnce(null) // by googleId
      txFindUniqueMock.mockResolvedValueOnce(pendingRegistration) // by email

      await expect(new GoogleSignInUseCase().execute({ idToken: 'token' })).rejects.toMatchObject({
        code: 'GOOGLE_EMAIL_UNVERIFIED',
      })

      expect(txUpdateMock).not.toHaveBeenCalled()
      expect(txEmailAuthTokenDeleteManyMock).not.toHaveBeenCalled()
      expect(txSessionDeleteManyMock).not.toHaveBeenCalled()
    })

    // REGRESSION GUARD — DO NOT DELETE. `emailVerifiedAt` is a new column and
    // is null on every row that predates it, which is every provider user in
    // production. A takeover predicate that reads only that null would fire on
    // the entire user base at their next sign-in and sign everyone out.
    it('Given an existing Apple user with emailVerifiedAt null, no password and no tokens, should link Google without taking the row over or moving tokenVersion', async () => {
      const appleUser = {
        ...baseRow,
        googleId: null,
        appleId: 'apple-1',
        passwordHash: null,
        emailVerifiedAt: null,
        tokenVersion: 7,
      }
      txFindUniqueMock.mockResolvedValueOnce(null) // by googleId
      txFindUniqueMock.mockResolvedValueOnce(appleUser) // by email
      txUpdateMock.mockImplementation(async ({ data }: { data: Record<string, unknown> }) => ({
        ...appleUser,
        ...data,
      }))

      await new GoogleSignInUseCase().execute({ idToken: 'token' })

      const updateArgs = txUpdateMock.mock.calls[0]?.[0] as { data: Record<string, unknown> }
      expect(updateArgs.data).toEqual({ googleId: IDENTITY.googleId })
      expect(updateArgs.data).not.toHaveProperty('tokenVersion')
      expect(txEmailAuthTokenDeleteManyMock).not.toHaveBeenCalled()
      expect(txSessionDeleteManyMock).not.toHaveBeenCalled()
    })

    it('Given a legacy row with no provider, no password and no pending code, should link without taking it over', async () => {
      const legacyRow = {
        ...baseRow,
        googleId: null,
        appleId: null,
        passwordHash: null,
        emailVerifiedAt: null,
        tokenVersion: 4,
      }
      txFindUniqueMock.mockResolvedValueOnce(null) // by googleId
      txFindUniqueMock.mockResolvedValueOnce(legacyRow) // by email
      txUpdateMock.mockImplementation(async ({ data }: { data: Record<string, unknown> }) => ({
        ...legacyRow,
        ...data,
      }))

      await new GoogleSignInUseCase().execute({ idToken: 'token' })

      const updateArgs = txUpdateMock.mock.calls[0]?.[0] as { data: Record<string, unknown> }
      expect(updateArgs.data).toEqual({ googleId: IDENTITY.googleId })
      expect(txSessionDeleteManyMock).not.toHaveBeenCalled()
    })

    it('Given a row still carrying an unconfirmed password hash, should take it over too', async () => {
      const legacyPasswordRow = {
        ...attackerRow,
        passwordHash: 'scrypt$65536$8$1$c2FsdA$aGFzaA',
      }
      txFindUniqueMock.mockResolvedValueOnce(null) // by googleId
      txFindUniqueMock.mockResolvedValueOnce(legacyPasswordRow) // by email
      txUpdateMock.mockImplementation(async ({ data }: { data: Record<string, unknown> }) => ({
        ...legacyPasswordRow,
        ...data,
      }))

      await new GoogleSignInUseCase().execute({ idToken: 'token' })

      const updateArgs = txUpdateMock.mock.calls[0]?.[0] as { data: Record<string, unknown> }
      expect(updateArgs.data).toMatchObject({ passwordHash: null, tokenVersion: { increment: 1 } })
    })
  })
})
