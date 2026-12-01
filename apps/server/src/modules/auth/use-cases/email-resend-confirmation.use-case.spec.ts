import type { FastifyBaseLogger } from 'fastify'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import '../../../core/typebox/register-formats'

const getUniqueMock = vi.fn()
const dispatchEmailAuthCodeMock = vi.fn(async () => true)
const hashPasswordMock = vi.fn(async (password: string) => `hashed:${password}`)

vi.mock('../repositories/user.repository', () => ({
  UserRepository: class {
    getUnique = getUniqueMock
  },
}))

vi.mock('../lib/dispatch-email-auth-code', () => ({
  dispatchEmailAuthCode: dispatchEmailAuthCodeMock,
}))

vi.mock('../../../services/auth/password', async () => {
  const actual = await vi.importActual<typeof import('../../../services/auth/password')>(
    '../../../services/auth/password',
  )
  return { ...actual, hashPassword: hashPasswordMock }
})

const { EmailResendConfirmationUseCase } = await import('./email-resend-confirmation.use-case')

const log = { info: vi.fn(), warn: vi.fn(), error: vi.fn() } as unknown as FastifyBaseLogger

const EMAIL = 'someone@example.com'

const PASSWORD = 'a quiet afternoon'

const unconfirmedRow = {
  id: 'user-1',
  email: EMAIL,
  googleId: null,
  appleId: null,
  passwordHash: null,
  emailVerifiedAt: null,
  emailRegistrationStartedAt: new Date('2026-09-15T11:00:00.000Z'),
  language: 'en',
}

const resend = (overrides: Record<string, unknown> = {}) =>
  new EmailResendConfirmationUseCase().execute(
    { email: EMAIL, password: PASSWORD, ...overrides } as never,
    log,
  )

describe('[EmailResendConfirmationUseCase]', () => {
  beforeEach(() => {
    getUniqueMock.mockReset().mockResolvedValue(unconfirmedRow)
    dispatchEmailAuthCodeMock.mockReset().mockResolvedValue(true)
    hashPasswordMock.mockClear()
  })

  it('Given a pending registration, should send the code again bound to the password submitted here', async () => {
    await resend()

    expect(dispatchEmailAuthCodeMock).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: 'user-1',
        purpose: 'verify',
        to: EMAIL,
        candidatePasswordHash: `hashed:${PASSWORD}`,
      }),
    )
  })

  // A resend that reused the stored candidate would hand whoever asked a code
  // bound to a stranger's password: openable by nobody, and it would spend the
  // per-address window their own registration then needs.
  it("Given a stranger registered the address first, should bind the caller's own password, never the one already stored", async () => {
    getUniqueMock.mockResolvedValue({
      ...unconfirmedRow,
      passwordHash: 'the-strangers-hash',
    })

    await resend({ password: 'what the real person types' })

    expect(dispatchEmailAuthCodeMock).toHaveBeenCalledWith(
      expect.objectContaining({
        candidatePasswordHash: 'hashed:what the real person types',
      }),
    )
  })

  it('Given a row with no registration of its own, should send nothing', async () => {
    getUniqueMock.mockResolvedValue({
      ...unconfirmedRow,
      emailRegistrationStartedAt: null,
      passwordHash: null,
    })

    await expect(resend()).resolves.toBeUndefined()

    expect(dispatchEmailAuthCodeMock).not.toHaveBeenCalled()
  })

  it('Given a password from the deny-list, should refuse before touching the database', async () => {
    await expect(resend({ password: 'password123' })).rejects.toMatchObject({
      code: 'PASSWORD_TOO_COMMON',
      statusCode: 422,
    })

    expect(getUniqueMock).not.toHaveBeenCalled()
  })

  it('Given an already-confirmed account, should send nothing', async () => {
    getUniqueMock.mockResolvedValue({ ...unconfirmedRow, emailVerifiedAt: new Date() })

    await expect(resend()).resolves.toBeUndefined()

    expect(dispatchEmailAuthCodeMock).not.toHaveBeenCalled()
  })

  it('Given a provider-only account, should send nothing', async () => {
    getUniqueMock.mockResolvedValue({ ...unconfirmedRow, appleId: 'apple-1' })

    await expect(resend()).resolves.toBeUndefined()

    expect(dispatchEmailAuthCodeMock).not.toHaveBeenCalled()
  })

  it('Given no account for the address, should send nothing', async () => {
    getUniqueMock.mockResolvedValue(null)

    await expect(resend()).resolves.toBeUndefined()

    expect(dispatchEmailAuthCodeMock).not.toHaveBeenCalled()
  })

  it('Given every branch, should resolve with nothing so the 204 enumerates no address', async () => {
    const branches = [
      null,
      unconfirmedRow,
      { ...unconfirmedRow, googleId: 'google-1' },
      { ...unconfirmedRow, emailVerifiedAt: new Date() },
    ]

    for (const row of branches) {
      getUniqueMock.mockResolvedValue(row)
      await expect(resend()).resolves.toBeUndefined()
    }
  })

  it('Given the send throttle refuses, should still resolve', async () => {
    dispatchEmailAuthCodeMock.mockResolvedValue(false)

    await expect(resend()).resolves.toBeUndefined()
  })

  it('Given a mixed-case address, should normalize it before the lookup', async () => {
    await resend({ email: 'SomeOne@Example.COM' })

    expect(getUniqueMock).toHaveBeenCalledWith({ where: { email: EMAIL } })
  })

  describe('the timing answers nothing either', () => {
    it('Given every branch, should perform exactly one key derivation', async () => {
      const branches = [
        null,
        unconfirmedRow,
        { ...unconfirmedRow, googleId: 'google-1' },
        { ...unconfirmedRow, emailVerifiedAt: new Date() },
      ]

      for (const row of branches) {
        hashPasswordMock.mockClear()
        getUniqueMock.mockResolvedValue(row)
        await resend()
        expect(hashPasswordMock).toHaveBeenCalledTimes(1)
      }
    })

    it('Given an unknown address, should derive before it has even looked the address up', async () => {
      getUniqueMock.mockResolvedValue(null)

      await resend()

      expect(hashPasswordMock.mock.invocationCallOrder[0]).toBeLessThan(
        getUniqueMock.mock.invocationCallOrder[0] ?? 0,
      )
    })
  })
})
