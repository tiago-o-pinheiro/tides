import { LEGAL_DOCUMENTS_VERSION } from '@tides/models'
import type { FastifyBaseLogger } from 'fastify'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { normalizeLocale } from '@tides/translations'
import '../../../core/typebox/register-formats'
import {
  buildAccountExistsPasswordMessage,
  buildAccountExistsProviderMessage,
  PROVIDER_LABELS,
} from '../../../services/email/messages'

const getUniqueMock = vi.fn()
const createMock = vi.fn()
const dispatchEmailAuthCodeMock = vi.fn(async (_params: { candidatePasswordHash?: string | null }) => true)
const sendEmailMock = vi.fn(async () => true)
const enqueueMemoryBackfillMock = vi.fn(async () => {})
const hashPasswordMock = vi.fn(async (password: string) => `hashed:${password}`)
const claimEmailNoticeSendMock = vi.fn(async () => true)

vi.mock('../repositories/user.repository', () => ({
  UserRepository: class {
    getUnique = getUniqueMock
    create = createMock
  },
}))

vi.mock('../lib/dispatch-email-auth-code', () => ({
  dispatchEmailAuthCode: dispatchEmailAuthCodeMock,
}))

vi.mock('../lib/email-auth-token', () => ({
  claimEmailNoticeSend: claimEmailNoticeSendMock,
}))

vi.mock('../../../services/email/email', () => ({
  sendEmail: sendEmailMock,
}))

vi.mock('../../../services/memory-backfill/memory-backfill', () => ({
  enqueueMemoryBackfill: enqueueMemoryBackfillMock,
}))

vi.mock('../../../services/auth/password', async () => {
  const actual = await vi.importActual<typeof import('../../../services/auth/password')>(
    '../../../services/auth/password',
  )
  return { ...actual, hashPassword: hashPasswordMock }
})

const { EmailRegisterUseCase } = await import('./email-register.use-case')

const log = {
  info: vi.fn(),
  warn: vi.fn(),
  error: vi.fn(),
} as unknown as FastifyBaseLogger

const EMAIL = 'someone@example.com'
const PASSWORD = 'a quiet afternoon'

const baseRow = {
  id: 'user-1',
  email: EMAIL,
  googleId: null,
  appleId: null,
  passwordHash: null,
  passwordUpdatedAt: null,
  emailVerifiedAt: null,
  emailRegistrationStartedAt: null,
  language: 'es',
}

const pendingRegistration = { ...baseRow, emailRegistrationStartedAt: new Date() }

const ACCOUNT_LOCALE = normalizeLocale(baseRow.language)

const register = (overrides: Record<string, unknown> = {}) =>
  new EmailRegisterUseCase().execute(
    { email: EMAIL, password: PASSWORD, ...overrides } as never,
    log,
  )

describe('[EmailRegisterUseCase]', () => {
  afterEach(() => vi.unstubAllEnvs())

  beforeEach(() => {
    getUniqueMock.mockReset().mockResolvedValue(null)
    createMock.mockReset().mockResolvedValue({ ...baseRow, passwordHash: 'hashed' })
    dispatchEmailAuthCodeMock.mockReset().mockResolvedValue(true)
    sendEmailMock.mockReset().mockResolvedValue(true)
    enqueueMemoryBackfillMock.mockReset().mockResolvedValue(undefined)
    hashPasswordMock.mockClear()
    claimEmailNoticeSendMock.mockReset().mockResolvedValue(true)
  })

  it('Given no account for the address, should create one with no password at all and send the code', async () => {
    await register()

    const { data } = createMock.mock.calls[0]?.[0] as { data: Record<string, unknown> }
    expect(data.email).toBe(EMAIL)
    expect(data.emailRegistrationStartedAt).toBeInstanceOf(Date)
    expect(data.passwordHash).toBeUndefined()
    expect(data.passwordUpdatedAt).toBeUndefined()
    expect(data.emailVerifiedAt).toBeUndefined()
  })

  it('Given no account for the address, should stamp the current Terms version at creation', async () => {
    await register()

    const { data } = createMock.mock.calls[0]?.[0] as { data: Record<string, unknown> }
    expect(data.termsAcceptedVersion).toBe(LEGAL_DOCUMENTS_VERSION)
    expect(data.termsAcceptedAt).toBeInstanceOf(Date)
  })

  it('Given a registration, should put the typed password on the verify token instead of on the row', async () => {
    await register()

    expect(dispatchEmailAuthCodeMock).toHaveBeenCalledWith(
      expect.objectContaining({
        purpose: 'verify',
        to: EMAIL,
        candidatePasswordHash: `hashed:${PASSWORD}`,
      }),
    )
  })

  it('Given a brand-new account, should grant the sign-up trial the providers grant', async () => {
    await register()

    const { data } = createMock.mock.calls[0]?.[0] as { data: Record<string, unknown> }
    expect(data).toHaveProperty('trialEndsAt')
  })

  it.each([
    ['true', true],
    ['false', false],
  ] as const)(
    'Given Tides+ free-while-small is %s, should record founding membership as %s on a new email registration',
    async (flag, expected) => {
      vi.stubEnv('TIDES_PLUS_FREE_WHILE_SMALL', flag)

      await register()

      const { data } = createMock.mock.calls[0]?.[0] as { data: Record<string, unknown> }
      expect(data.foundingMember).toBe(expected)
    },
  )

  it('Given a pending registration while free-while-small is on, should preserve its stored founding status', async () => {
    vi.stubEnv('TIDES_PLUS_FREE_WHILE_SMALL', 'true')
    getUniqueMock.mockResolvedValue({ ...pendingRegistration, foundingMember: false })

    await register()

    expect(createMock).not.toHaveBeenCalled()
    expect(dispatchEmailAuthCodeMock).toHaveBeenCalledTimes(1)
  })

  it('Given a new account, should never enqueue a memory backfill — the account is not real until it is confirmed', async () => {
    await register()

    expect(enqueueMemoryBackfillMock).not.toHaveBeenCalled()
  })

  it('Given a Google account on that address, should leave the row untouched and point the person at Google', async () => {
    getUniqueMock.mockResolvedValue({ ...baseRow, googleId: 'google-1' })

    await register()

    expect(createMock).not.toHaveBeenCalled()
    expect(dispatchEmailAuthCodeMock).not.toHaveBeenCalled()
    expect(sendEmailMock).toHaveBeenCalledWith(
      buildAccountExistsProviderMessage({
        to: EMAIL,
        locale: ACCOUNT_LOCALE,
        provider: PROVIDER_LABELS.google,
      }),
      log,
    )
  })

  it('Given an Apple account on that address, should name Apple rather than Google', async () => {
    getUniqueMock.mockResolvedValue({ ...baseRow, appleId: 'apple-1' })

    await register()

    expect(sendEmailMock).toHaveBeenCalledWith(
      buildAccountExistsProviderMessage({
        to: EMAIL,
        locale: ACCOUNT_LOCALE,
        provider: PROVIDER_LABELS.apple,
      }),
      log,
    )
    expect(sendEmailMock).not.toHaveBeenCalledWith(
      buildAccountExistsProviderMessage({
        to: EMAIL,
        locale: ACCOUNT_LOCALE,
        provider: PROVIDER_LABELS.google,
      }),
      log,
    )
  })

  it('Given a pending registration on that address, should issue a fresh code carrying the password just typed', async () => {
    getUniqueMock.mockResolvedValue(pendingRegistration)

    await register({ password: 'an entirely different one' })

    expect(createMock).not.toHaveBeenCalled()
    expect(dispatchEmailAuthCodeMock).toHaveBeenCalledWith(
      expect.objectContaining({
        purpose: 'verify',
        userId: 'user-1',
        candidatePasswordHash: 'hashed:an entirely different one',
      }),
    )
  })

  // The takeover: a stranger registers the address first, the real owner
  // registers it second. Issuing kills the stranger's token, so the code the
  // owner receives can only be completed with the owner's own password.
  it("Given a stranger registered first, should leave the newest registration's password as the only one that can open the account", async () => {
    getUniqueMock.mockResolvedValue(pendingRegistration)

    await register({ password: 'the real owner types this' })

    const dispatched = dispatchEmailAuthCodeMock.mock.calls[0]?.[0] as {
      candidatePasswordHash: string
    }
    expect(dispatched.candidatePasswordHash).toBe('hashed:the real owner types this')
    expect(createMock).not.toHaveBeenCalled()
  })

  it('Given an unconfirmed row still carrying a legacy password hash, should treat it as a pending registration', async () => {
    getUniqueMock.mockResolvedValue({ ...baseRow, passwordHash: 'the-original-hash' })

    await register()

    expect(dispatchEmailAuthCodeMock).toHaveBeenCalledWith(
      expect.objectContaining({ purpose: 'verify', userId: 'user-1' }),
    )
  })

  // The person receiving these did not ask for them. Without the same
  // per-address window every other send honours, a stranger rotating IPs could
  // have Tides mail a real person repeatedly.
  describe('the unsolicited notices are throttled per address too', () => {
    it('Given a notice already sent inside the window, should send nothing', async () => {
      claimEmailNoticeSendMock.mockResolvedValue(false)
      getUniqueMock.mockResolvedValue({ ...baseRow, googleId: 'google-1' })

      await register()

      expect(sendEmailMock).not.toHaveBeenCalled()
    })

    it('Given a confirmed password account already notified, should send nothing', async () => {
      claimEmailNoticeSendMock.mockResolvedValue(false)
      getUniqueMock.mockResolvedValue({
        ...baseRow,
        passwordHash: 'hash',
        emailVerifiedAt: new Date(),
      })

      await register()

      expect(sendEmailMock).not.toHaveBeenCalled()
    })

    it('Given a throttled notice, should still resolve with nothing so the 204 is unchanged', async () => {
      claimEmailNoticeSendMock.mockResolvedValue(false)
      getUniqueMock.mockResolvedValue({ ...baseRow, googleId: 'google-1' })

      await expect(register()).resolves.toBeUndefined()
    })
  })

  it("Given a confirmed password account, should send the recovery note in the account's own language and never rewrite the stored password", async () => {
    getUniqueMock.mockResolvedValue({
      ...baseRow,
      passwordHash: 'the-original-hash',
      emailVerifiedAt: new Date(),
    })

    await register({ locale: 'en' })

    expect(createMock).not.toHaveBeenCalled()
    expect(dispatchEmailAuthCodeMock).not.toHaveBeenCalled()
    expect(sendEmailMock).toHaveBeenCalledWith(
      buildAccountExistsPasswordMessage({ to: EMAIL, locale: ACCOUNT_LOCALE }),
      log,
    )
    expect(sendEmailMock).not.toHaveBeenCalledWith(
      buildAccountExistsPasswordMessage({ to: EMAIL, locale: 'en' }),
      log,
    )
  })

  it('Given a legacy row with no provider, no password and no registration of its own, should claim nothing and send nothing', async () => {
    getUniqueMock.mockResolvedValue(baseRow)

    await register()

    expect(createMock).not.toHaveBeenCalled()
    expect(sendEmailMock).not.toHaveBeenCalled()
    expect(dispatchEmailAuthCodeMock).not.toHaveBeenCalled()
  })

  it('Given a confirmed row with no provider and no password, should treat it as an orphan and send nothing', async () => {
    getUniqueMock.mockResolvedValue({ ...baseRow, emailVerifiedAt: new Date() })

    await register()

    expect(sendEmailMock).not.toHaveBeenCalled()
    expect(dispatchEmailAuthCodeMock).not.toHaveBeenCalled()
  })

  it('Given every branch, should resolve with nothing so the 204 is byte-identical and enumerates no address', async () => {
    const branches = [
      null,
      { ...baseRow, googleId: 'google-1' },
      pendingRegistration,
      { ...baseRow, passwordHash: 'hash', emailVerifiedAt: new Date() },
    ]

    for (const row of branches) {
      getUniqueMock.mockResolvedValue(row)
      await expect(register()).resolves.toBeUndefined()
    }
  })

  it('Given every branch, should pay for exactly one key derivation so the timing enumerates no address either', async () => {
    const branches = [
      null,
      { ...baseRow, googleId: 'google-1' },
      pendingRegistration,
      { ...baseRow, passwordHash: 'hash', emailVerifiedAt: new Date() },
    ]

    for (const row of branches) {
      hashPasswordMock.mockClear()
      getUniqueMock.mockResolvedValue(row)
      await register()
      expect(hashPasswordMock).toHaveBeenCalledTimes(1)
    }
  })

  it('Given an existing account, should write in the language that account already chose', async () => {
    getUniqueMock.mockResolvedValue({ ...pendingRegistration, language: 'pt-br' })

    await register({ locale: 'en' })

    expect(dispatchEmailAuthCodeMock).toHaveBeenCalledWith(
      expect.objectContaining({ locale: 'pt-br' }),
    )
  })

  it('Given a legacy Catalan locale on sign-up, should persist Spanish', async () => {
    await register({ locale: 'ca' })

    const { data } = createMock.mock.calls[0]?.[0] as { data: Record<string, unknown> }
    expect(data.language).toBe('es')
  })

  it('Given a password below the length floor, should refuse at the schema boundary before touching the database', async () => {
    await expect(register({ password: 'short' })).rejects.toThrow()

    expect(getUniqueMock).not.toHaveBeenCalled()
    expect(createMock).not.toHaveBeenCalled()
  })

  it('Given a password from the deny-list, should refuse it', async () => {
    await expect(register({ password: 'password123' })).rejects.toMatchObject({
      code: 'PASSWORD_TOO_COMMON',
      statusCode: 422,
    })

    expect(getUniqueMock).not.toHaveBeenCalled()
  })

  it('Given the password is the address itself, should refuse it', async () => {
    await expect(register({ password: EMAIL })).rejects.toMatchObject({
      code: 'PASSWORD_LOOKS_LIKE_EMAIL',
    })
  })

  it('Given a mixed-case address, should normalize it before the lookup and the write', async () => {
    await register({ email: 'SomeOne@Example.COM' })

    expect(getUniqueMock).toHaveBeenCalledWith({ where: { email: EMAIL } })
    const { data } = createMock.mock.calls[0]?.[0] as { data: Record<string, unknown> }
    expect(data.email).toBe(EMAIL)
  })

  it('Given the email never leaves the building, should still resolve so a delivery failure cannot enumerate the address', async () => {
    sendEmailMock.mockResolvedValue(false)
    dispatchEmailAuthCodeMock.mockResolvedValue(false)

    await expect(register()).resolves.toBeUndefined()
  })
})
