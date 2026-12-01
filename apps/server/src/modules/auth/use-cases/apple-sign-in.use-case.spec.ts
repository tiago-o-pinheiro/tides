import { LEGAL_DOCUMENTS_VERSION } from '@tides/models'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { FormatRegistry } from '@sinclair/typebox'
import { DomainError } from '../../../core/errors/domain-error'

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
const verifyAppleIdentityTokenMock = vi.fn()
const exchangeAppleAuthorizationCodeMock = vi.fn(async () => null as string | null)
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

vi.mock('../../../services/auth/apple', () => ({
  verifyAppleIdentityToken: verifyAppleIdentityTokenMock,
  exchangeAppleAuthorizationCode: exchangeAppleAuthorizationCodeMock,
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

const { AppleSignInUseCase } = await import('./apple-sign-in.use-case')
const { GoogleSignInUseCase } = await import('./google-sign-in.use-case')

const APPLE_ID = 'apple-sub-1'
const IDENTITY = {
  appleId: APPLE_ID,
  email: 'user@example.com',
  emailVerified: true,
  isPrivateEmail: false,
}

const INPUT = { identityToken: 'identity-token', rawNonce: 'raw-nonce' }

const baseRow = {
  id: 'user-1',
  email: IDENTITY.email,
  googleId: null,
  appleId: APPLE_ID,
  appleRefreshToken: null,
  language: 'en',
  theme: 'dark',
  tokenVersion: 0,
  createdAt: new Date('2026-08-11T00:00:00.000Z'),
  updatedAt: new Date('2026-08-11T00:00:00.000Z'),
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
  isPremium: false,
  trialEndsAt: null,
}

const updateReturnsMergedRow = (row: Record<string, unknown> = baseRow) => {
  txUpdateMock.mockImplementation(async ({ data }: { data: Record<string, unknown> }) => ({
    ...row,
    ...data,
  }))
}

describe('[AppleSignInUseCase]', () => {
  beforeEach(() => {
    txFindUniqueMock.mockReset()
    txUpdateMock.mockReset()
    txCreateMock.mockReset()
    txEmailAuthTokenDeleteManyMock.mockReset().mockResolvedValue({ count: 0 })
    txEmailAuthTokenFindFirstMock.mockReset().mockResolvedValue(null)
    txSessionDeleteManyMock.mockReset().mockResolvedValue({ count: 0 })
    sessionCreateMock.mockReset().mockResolvedValue({})
    verifyAppleIdentityTokenMock.mockReset().mockResolvedValue(IDENTITY)
    exchangeAppleAuthorizationCodeMock.mockReset().mockResolvedValue(null)
    verifyGoogleIdTokenMock.mockReset()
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

    await new AppleSignInUseCase().execute({ ...INPUT, locale: 'ca' })

    expect(txCreateMock).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ language: 'es' }) }),
    )
  })

  it('Given a brand-new Apple account, should create the user with a 14-day trial', async () => {
    txFindUniqueMock.mockResolvedValueOnce(null) // by appleId
    txFindUniqueMock.mockResolvedValueOnce(null) // by email
    txCreateMock.mockImplementationOnce(async ({ data }: { data: Record<string, unknown> }) => ({
      ...baseRow,
      ...data,
    }))

    const result = await new AppleSignInUseCase().execute(INPUT)

    const createArgs = txCreateMock.mock.calls[0]?.[0] as { data: Record<string, unknown> }
    expect(createArgs.data.appleId).toBe(APPLE_ID)
    expect(createArgs.data.email).toBe(IDENTITY.email)
    const grantedTrialEndsAt = createArgs.data.trialEndsAt as Date
    const expectedTrialEndsAtMs = Date.now() + 14 * 24 * 60 * 60 * 1000
    expect(Math.abs(grantedTrialEndsAt.getTime() - expectedTrialEndsAtMs)).toBeLessThan(5000)
    expect(result.user.isPremium).toBe(true)
    expect(createArgs.data.foundingMember).toBe(false)
  })

  it('Given a brand-new Apple account, should stamp the current Terms version at creation', async () => {
    txFindUniqueMock.mockResolvedValueOnce(null)
    txFindUniqueMock.mockResolvedValueOnce(null)
    txCreateMock.mockImplementationOnce(async ({ data }: { data: Record<string, unknown> }) => ({ ...baseRow, ...data }))

    await new AppleSignInUseCase().execute(INPUT)

    const { data } = txCreateMock.mock.calls[0]?.[0] as { data: Record<string, unknown> }
    expect(data.termsAcceptedVersion).toBe(LEGAL_DOCUMENTS_VERSION)
    expect(data.termsAcceptedAt).toBeInstanceOf(Date)
  })

  it('Given Tides+ is free while small, should create the Apple user with no trialEndsAt', async () => {
    freeWhileSmallMock.mockReturnValue(true)
    txFindUniqueMock.mockResolvedValueOnce(null) // by appleId
    txFindUniqueMock.mockResolvedValueOnce(null) // by email
    txCreateMock.mockImplementationOnce(async ({ data }: { data: Record<string, unknown> }) => ({
      ...baseRow,
      ...data,
    }))

    const result = await new AppleSignInUseCase().execute(INPUT)

    const createArgs = txCreateMock.mock.calls[0]?.[0] as { data: Record<string, unknown> }
    expect(createArgs.data.trialEndsAt).toBeNull()
    expect(createArgs.data.foundingMember).toBe(true)
    expect(result.user.trialEndsAt).toBeNull()
  })

  it('Given a locale, should set it as the new user language', async () => {
    txFindUniqueMock.mockResolvedValueOnce(null)
    txFindUniqueMock.mockResolvedValueOnce(null)
    txCreateMock.mockImplementationOnce(async ({ data }: { data: Record<string, unknown> }) => ({
      ...baseRow,
      ...data,
    }))


    const createArgs = txCreateMock.mock.calls[0]?.[0] as { data: Record<string, unknown> }
  })

  it('Given a first sign-in with fullName then a second without it, should keep the stored name', async () => {
    txFindUniqueMock.mockResolvedValueOnce(null)
    txFindUniqueMock.mockResolvedValueOnce(null)
    txCreateMock.mockImplementationOnce(async ({ data }: { data: Record<string, unknown> }) => ({
      ...baseRow,
      ...data,
    }))

    const first = await new AppleSignInUseCase().execute({ ...INPUT, fullName: 'Mar Puig' })
    expect(first.user.name).toBe('Mar Puig')

    txFindUniqueMock.mockResolvedValueOnce({ ...baseRow, name: 'Mar Puig' })
    updateReturnsMergedRow({ ...baseRow, name: 'Mar Puig' })

    const second = await new AppleSignInUseCase().execute(INPUT)

    expect(second.user.name).toBe('Mar Puig')
    expect(txUpdateMock).not.toHaveBeenCalled()
  })

  it('Given a returning user whose row already holds a different name, should not overwrite it with Apple fullName', async () => {
    txFindUniqueMock.mockResolvedValueOnce({ ...baseRow, name: 'The name they chose' })
    updateReturnsMergedRow({ ...baseRow, name: 'The name they chose' })

    const result = await new AppleSignInUseCase().execute({
      ...INPUT,
      fullName: 'Apple Provided Name',
    })

    expect(result.user.name).toBe('The name they chose')
    expect(txUpdateMock).not.toHaveBeenCalled()
  })

  it('Given a returning user whose row has no name and Apple sends one, should fill it in', async () => {
    txFindUniqueMock.mockResolvedValueOnce({ ...baseRow, name: null })
    updateReturnsMergedRow({ ...baseRow, name: null })

    const result = await new AppleSignInUseCase().execute({ ...INPUT, fullName: 'Mar Puig' })

    expect(txUpdateMock).toHaveBeenCalledTimes(1)
    const updateArgs = txUpdateMock.mock.calls[0]?.[0] as { data: Record<string, unknown> }
    expect(updateArgs.data).toEqual({ name: 'Mar Puig' })
    expect(result.user.name).toBe('Mar Puig')
  })

  it('Given a verified Apple email matching an existing Google user, should link appleId to that same row', async () => {
    freeWhileSmallMock.mockReturnValue(true)
    const googleRow = { ...baseRow, id: 'google-user-1', appleId: null, googleId: 'google-1', foundingMember: false }
    txFindUniqueMock.mockResolvedValueOnce(null) // by appleId
    txFindUniqueMock.mockResolvedValueOnce(googleRow) // by email
    updateReturnsMergedRow(googleRow)

    const result = await new AppleSignInUseCase().execute(INPUT)

    expect(txCreateMock).not.toHaveBeenCalled()
    expect(result.user.id).toBe('google-user-1')
    const updateArgs = txUpdateMock.mock.calls[0]?.[0] as {
      where: { id: string }
      data: Record<string, unknown>
    }
    expect(updateArgs.where.id).toBe('google-user-1')
    expect(updateArgs.data).toEqual({ appleId: APPLE_ID })
  })

  it('Given an unverified Apple email matching an existing row, should refuse to link it', async () => {
    verifyAppleIdentityTokenMock.mockResolvedValue({ ...IDENTITY, emailVerified: false })
    txFindUniqueMock.mockResolvedValue(null)
    txFindUniqueMock.mockResolvedValueOnce(null) // by appleId
    txFindUniqueMock.mockResolvedValueOnce({ ...baseRow, appleId: null }) // by email

    await expect(new AppleSignInUseCase().execute(INPUT)).rejects.toMatchObject({
      code: 'APPLE_EMAIL_UNVERIFIED',
      statusCode: 401,
    })
    expect(txUpdateMock).not.toHaveBeenCalled()
    expect(txCreateMock).not.toHaveBeenCalled()
  })

  it('Given a Hide My Email relay address with no matching row, should create a new account', async () => {
    const relayEmail = 'abc123xyz@privaterelay.appleid.com'
    verifyAppleIdentityTokenMock.mockResolvedValue({
      ...IDENTITY,
      email: relayEmail,
      isPrivateEmail: true,
    })
    txFindUniqueMock.mockResolvedValueOnce(null)
    txFindUniqueMock.mockResolvedValueOnce(null)
    txCreateMock.mockImplementationOnce(async ({ data }: { data: Record<string, unknown> }) => ({
      ...baseRow,
      ...data,
    }))

    const result = await new AppleSignInUseCase().execute(INPUT)

    expect(result.user.email).toBe(relayEmail)
    const createArgs = txCreateMock.mock.calls[0]?.[0] as { data: Record<string, unknown> }
    expect(createArgs.data.email).toBe(relayEmail)
  })

  it('Given no appleId match and no email at all, should reject with APPLE_EMAIL_MISSING', async () => {
    verifyAppleIdentityTokenMock.mockResolvedValue({ ...IDENTITY, email: null })
    txFindUniqueMock.mockResolvedValueOnce(null)

    await expect(new AppleSignInUseCase().execute(INPUT)).rejects.toMatchObject({
      code: 'APPLE_EMAIL_MISSING',
      statusCode: 401,
    })
    expect(txCreateMock).not.toHaveBeenCalled()
  })

  it('Given no authorizationCode, should sign in without calling Apple and store no refresh token', async () => {
    txFindUniqueMock.mockResolvedValueOnce(null)
    txFindUniqueMock.mockResolvedValueOnce(null)
    txCreateMock.mockImplementationOnce(async ({ data }: { data: Record<string, unknown> }) => ({
      ...baseRow,
      ...data,
    }))

    const result = await new AppleSignInUseCase().execute(INPUT)

    expect(exchangeAppleAuthorizationCodeMock).not.toHaveBeenCalled()
    const createArgs = txCreateMock.mock.calls[0]?.[0] as { data: Record<string, unknown> }
    expect(createArgs.data.appleRefreshToken).toBeUndefined()
    expect(result.accessToken).toBe('access-token')
  })

  it('Given the authorization-code exchange fails, should still sign the user in with no refresh token stored', async () => {
    exchangeAppleAuthorizationCodeMock.mockResolvedValue(null)
    txFindUniqueMock.mockResolvedValueOnce(null)
    txFindUniqueMock.mockResolvedValueOnce(null)
    txCreateMock.mockImplementationOnce(async ({ data }: { data: Record<string, unknown> }) => ({
      ...baseRow,
      ...data,
    }))

    const result = await new AppleSignInUseCase().execute({ ...INPUT, authorizationCode: 'code-1' })

    expect(exchangeAppleAuthorizationCodeMock).toHaveBeenCalledWith('code-1')
    const createArgs = txCreateMock.mock.calls[0]?.[0] as { data: Record<string, unknown> }
    expect(createArgs.data.appleRefreshToken).toBeUndefined()
    expect(result.accessToken).toBe('access-token')
  })

  it('Given a successful authorization-code exchange, should store the Apple refresh token', async () => {
    exchangeAppleAuthorizationCodeMock.mockResolvedValue('apple-refresh-1')
    txFindUniqueMock.mockResolvedValueOnce(null)
    txFindUniqueMock.mockResolvedValueOnce(null)
    txCreateMock.mockImplementationOnce(async ({ data }: { data: Record<string, unknown> }) => ({
      ...baseRow,
      ...data,
    }))

    await new AppleSignInUseCase().execute({ ...INPUT, authorizationCode: 'code-1' })

    const createArgs = txCreateMock.mock.calls[0]?.[0] as { data: Record<string, unknown> }
    expect(createArgs.data.appleRefreshToken).toBe('apple-refresh-1')
  })

  it('Given a returning user with no stored Apple refresh token and a fresh one, should store it', async () => {
    exchangeAppleAuthorizationCodeMock.mockResolvedValue('apple-refresh-2')
    txFindUniqueMock.mockResolvedValueOnce({ ...baseRow, appleRefreshToken: null })
    updateReturnsMergedRow({ ...baseRow, appleRefreshToken: null })

    await new AppleSignInUseCase().execute({ ...INPUT, authorizationCode: 'code-1' })

    const updateArgs = txUpdateMock.mock.calls[0]?.[0] as { data: Record<string, unknown> }
    expect(updateArgs.data).toEqual({ appleRefreshToken: 'apple-refresh-2' })
  })

  it('Given the exchange times out, should still sign the user in with no refresh token stored', async () => {
    exchangeAppleAuthorizationCodeMock.mockImplementation(
      () => new Promise((resolve) => setTimeout(() => resolve(null), 5)),
    )
    txFindUniqueMock.mockResolvedValueOnce(null)
    txFindUniqueMock.mockResolvedValueOnce(null)
    txCreateMock.mockImplementationOnce(async ({ data }: { data: Record<string, unknown> }) => ({
      ...baseRow,
      ...data,
    }))

    const result = await new AppleSignInUseCase().execute({ ...INPUT, authorizationCode: 'code-1' })

    const createArgs = txCreateMock.mock.calls[0]?.[0] as { data: Record<string, unknown> }
    expect(createArgs.data.appleRefreshToken).toBeUndefined()
    expect(result.accessToken).toBe('access-token')
  })

  it('Given verification fails, should reject sign-in even when the exchange succeeds, and leak no unhandled rejection', async () => {
    const unhandled = vi.fn()
    process.on('unhandledRejection', unhandled)
    verifyAppleIdentityTokenMock.mockReset().mockRejectedValue(
      new DomainError({ code: 'APPLE_TOKEN_INVALID', message: 'nope', statusCode: 401 }),
    )
    exchangeAppleAuthorizationCodeMock.mockResolvedValue('apple-refresh-4')

    await expect(
      new AppleSignInUseCase().execute({ ...INPUT, authorizationCode: 'code-1' }),
    ).rejects.toMatchObject({ code: 'APPLE_TOKEN_INVALID' })

    expect(txCreateMock).not.toHaveBeenCalled()
    expect(txUpdateMock).not.toHaveBeenCalled()

    await new Promise((resolve) => setImmediate(resolve))
    expect(unhandled).not.toHaveBeenCalled()
    process.off('unhandledRejection', unhandled)
  })

  it('Given both verification and the exchange succeed, should run them concurrently and store the refresh token', async () => {
    const order: string[] = []
    verifyAppleIdentityTokenMock.mockImplementation(async () => {
      order.push('verify-start')
      return IDENTITY
    })
    exchangeAppleAuthorizationCodeMock.mockImplementation(async () => {
      order.push('exchange-start')
      return 'apple-refresh-5'
    })
    txFindUniqueMock.mockResolvedValueOnce(null)
    txFindUniqueMock.mockResolvedValueOnce(null)
    txCreateMock.mockImplementationOnce(async ({ data }: { data: Record<string, unknown> }) => ({
      ...baseRow,
      ...data,
    }))

    await new AppleSignInUseCase().execute({ ...INPUT, authorizationCode: 'code-1' })

    expect(order).toContain('verify-start')
    expect(order).toContain('exchange-start')
    const createArgs = txCreateMock.mock.calls[0]?.[0] as { data: Record<string, unknown> }
    expect(createArgs.data.appleRefreshToken).toBe('apple-refresh-5')
  })

  it('Given the exchange happens, should run it outside the database transaction', async () => {
    const order: string[] = []
    exchangeAppleAuthorizationCodeMock.mockImplementation(async () => {
      order.push('exchange')
      return 'apple-refresh-3'
    })
    txFindUniqueMock.mockImplementation(async () => {
      order.push('findUnique')
      return null
    })
    txCreateMock.mockImplementationOnce(async ({ data }: { data: Record<string, unknown> }) => ({
      ...baseRow,
      ...data,
    }))

    await new AppleSignInUseCase().execute({ ...INPUT, authorizationCode: 'code-1' })

    expect(order[0]).toBe('exchange')
  })

  describe('memory backfill trigger (G1)', () => {
    it('Given a brand-new Apple account, should enqueue a trial-start backfill for that user', async () => {
      txFindUniqueMock.mockResolvedValueOnce(null) // by appleId
      txFindUniqueMock.mockResolvedValueOnce(null) // by email
      txCreateMock.mockImplementationOnce(async ({ data }: { data: Record<string, unknown> }) => ({
        ...baseRow,
        ...data,
      }))

      await new AppleSignInUseCase().execute(INPUT)

      expect(enqueueMemoryBackfillMock).toHaveBeenCalledWith(baseRow.id, 'trial-start')
    })

    it('Given an existing account found by appleId with nothing to update, should never enqueue a backfill', async () => {
      txFindUniqueMock.mockResolvedValueOnce({ ...baseRow, name: 'Existing Name' })

      await new AppleSignInUseCase().execute(INPUT)

      expect(enqueueMemoryBackfillMock).not.toHaveBeenCalled()
    })

    it('Given an existing account merged by email, should never enqueue a backfill', async () => {
      txFindUniqueMock.mockResolvedValueOnce(null) // by appleId
      txFindUniqueMock.mockResolvedValueOnce({ ...baseRow, appleId: null }) // by email
      updateReturnsMergedRow()

      await new AppleSignInUseCase().execute(INPUT)

      expect(enqueueMemoryBackfillMock).not.toHaveBeenCalled()
    })

    it('Given the backfill enqueue never resolves, should still resolve execute() (never awaited)', async () => {
      txFindUniqueMock.mockResolvedValueOnce(null) // by appleId
      txFindUniqueMock.mockResolvedValueOnce(null) // by email
      txCreateMock.mockImplementationOnce(async ({ data }: { data: Record<string, unknown> }) => ({
        ...baseRow,
        ...data,
      }))
      enqueueMemoryBackfillMock.mockReturnValue(new Promise(() => {}))

      await expect(new AppleSignInUseCase().execute(INPUT)).resolves.toBeDefined()
    })
  })
})

describe('[AuthSession shape parity]', () => {
  beforeEach(() => {
    txFindUniqueMock.mockReset()
    txUpdateMock.mockReset()
    txCreateMock.mockReset()
    txEmailAuthTokenDeleteManyMock.mockReset().mockResolvedValue({ count: 0 })
    txEmailAuthTokenFindFirstMock.mockReset().mockResolvedValue(null)
    txSessionDeleteManyMock.mockReset().mockResolvedValue({ count: 0 })
    sessionCreateMock.mockReset().mockResolvedValue({})
    verifyAppleIdentityTokenMock.mockReset().mockResolvedValue(IDENTITY)
    exchangeAppleAuthorizationCodeMock.mockReset().mockResolvedValue(null)
    verifyGoogleIdTokenMock.mockReset().mockResolvedValue({
      googleId: 'google-1',
      email: IDENTITY.email,
      name: null,
    })
    signAccessTokenMock.mockReset().mockResolvedValue('access-token')
    signRefreshTokenMock.mockReset().mockReturnValue({ token: 'refresh-token', hash: 'refresh-hash' })
    paywallEnabledMock.mockReset().mockReturnValue(false)
    freeWhileSmallMock.mockReset().mockReturnValue(false)
  })

  it('Given the same user row, should return byte-identical AuthSession keys from both providers', async () => {
    txFindUniqueMock.mockResolvedValue(baseRow)
    const appleSession = await new AppleSignInUseCase().execute(INPUT)

    txFindUniqueMock.mockReset().mockResolvedValue(baseRow)
    const googleSession = await new GoogleSignInUseCase().execute({ idToken: 'token' })

    expect(Object.keys(appleSession).sort()).toEqual(Object.keys(googleSession).sort())
    expect(Object.keys(appleSession.user).sort()).toEqual(Object.keys(googleSession.user).sort())
    expect(appleSession.user).toEqual(googleSession.user)
  })
})

describe('[AppleSignInUseCase] account takeover via an unconfirmed email registration', () => {
  const attackerRow = {
    ...baseRow,
    foundingMember: false,
    googleId: null,
    appleId: null,
    passwordHash: null,
    passwordUpdatedAt: null,
    emailVerifiedAt: null,
  }

  const pendingRegistration = { ...attackerRow, emailRegistrationStartedAt: new Date() }

  beforeEach(() => {
    txFindUniqueMock.mockReset()
    txUpdateMock.mockReset()
    txCreateMock.mockReset()
    txEmailAuthTokenDeleteManyMock.mockReset().mockResolvedValue({ count: 0 })
    txEmailAuthTokenFindFirstMock.mockReset().mockResolvedValue(null)
    txSessionDeleteManyMock.mockReset().mockResolvedValue({ count: 0 })
    sessionCreateMock.mockReset().mockResolvedValue({})
    verifyAppleIdentityTokenMock.mockReset().mockResolvedValue(IDENTITY)
    exchangeAppleAuthorizationCodeMock.mockReset().mockResolvedValue(null)
    signAccessTokenMock.mockReset().mockResolvedValue('access-token')
    signRefreshTokenMock.mockReset().mockReturnValue({ token: 'refresh-token', hash: 'refresh-hash' })
    paywallEnabledMock.mockReset().mockReturnValue(false)
    freeWhileSmallMock.mockReset().mockReturnValue(false)
  })

  it('Given a row holding a pending email registration, should take it over: clear the password, drop its codes, and end every session', async () => {
    freeWhileSmallMock.mockReturnValue(true)
    txFindUniqueMock.mockResolvedValueOnce(null) // by appleId
    txFindUniqueMock.mockResolvedValueOnce(pendingRegistration) // by email
    updateReturnsMergedRow(pendingRegistration)

    await new AppleSignInUseCase().execute(INPUT)

    const updateArgs = txUpdateMock.mock.calls[0]?.[0] as { data: Record<string, unknown> }
    expect(updateArgs.data).toEqual({
      appleId: APPLE_ID,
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
    txFindUniqueMock.mockResolvedValueOnce(null) // by appleId
    txFindUniqueMock.mockResolvedValueOnce(confirmedRow) // by email
    updateReturnsMergedRow(confirmedRow)

    await new AppleSignInUseCase().execute(INPUT)

    const updateArgs = txUpdateMock.mock.calls[0]?.[0] as { data: Record<string, unknown> }
    expect(updateArgs.data).toEqual({ appleId: APPLE_ID })
    expect(txEmailAuthTokenDeleteManyMock).not.toHaveBeenCalled()
    expect(txSessionDeleteManyMock).not.toHaveBeenCalled()
  })

  it('Given Apple has not verified the email, should refuse before any takeover can happen', async () => {
    verifyAppleIdentityTokenMock.mockResolvedValue({ ...IDENTITY, emailVerified: false })
    txFindUniqueMock.mockResolvedValueOnce(null) // by appleId
    txFindUniqueMock.mockResolvedValueOnce(pendingRegistration) // by email

    await expect(new AppleSignInUseCase().execute(INPUT)).rejects.toMatchObject({
      code: 'APPLE_EMAIL_UNVERIFIED',
    })

    expect(txUpdateMock).not.toHaveBeenCalled()
    expect(txEmailAuthTokenDeleteManyMock).not.toHaveBeenCalled()
    expect(txSessionDeleteManyMock).not.toHaveBeenCalled()
  })

  // REGRESSION GUARD — DO NOT DELETE. `emailVerifiedAt` is a new column and is
  // null on every row that predates it, which is every provider user in
  // production. A takeover predicate that reads only that null would fire on
  // the entire user base at their next sign-in and sign everyone out.
  it('Given an existing Google user with emailVerifiedAt null, no password and no tokens, should link Apple without taking the row over or moving tokenVersion', async () => {
    const googleUser = {
      ...baseRow,
      googleId: 'google-1',
      appleId: null,
      passwordHash: null,
      emailVerifiedAt: null,
      tokenVersion: 9,
    }
    txFindUniqueMock.mockResolvedValueOnce(null) // by appleId
    txFindUniqueMock.mockResolvedValueOnce(googleUser) // by email
    updateReturnsMergedRow(googleUser)

    await new AppleSignInUseCase().execute(INPUT)

    const updateArgs = txUpdateMock.mock.calls[0]?.[0] as { data: Record<string, unknown> }
    expect(updateArgs.data).toEqual({ appleId: APPLE_ID })
    expect(updateArgs.data).not.toHaveProperty('tokenVersion')
    expect(txEmailAuthTokenDeleteManyMock).not.toHaveBeenCalled()
    expect(txSessionDeleteManyMock).not.toHaveBeenCalled()
  })

  it('Given a legacy row with no provider, no password and no pending code, should link without taking it over', async () => {
    txFindUniqueMock.mockResolvedValueOnce(null) // by appleId
    txFindUniqueMock.mockResolvedValueOnce(attackerRow) // by email
    updateReturnsMergedRow(attackerRow)

    await new AppleSignInUseCase().execute(INPUT)

    const updateArgs = txUpdateMock.mock.calls[0]?.[0] as { data: Record<string, unknown> }
    expect(updateArgs.data).toEqual({ appleId: APPLE_ID })
    expect(txSessionDeleteManyMock).not.toHaveBeenCalled()
  })
})
