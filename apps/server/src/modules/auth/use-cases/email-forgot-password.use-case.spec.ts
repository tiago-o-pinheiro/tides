import type { FastifyBaseLogger } from 'fastify'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import '../../../core/typebox/register-formats'

const getUniqueMock = vi.fn()
const dispatchEmailAuthCodeMock = vi.fn(async () => true)
const burnDecoyDerivationMock = vi.fn(async () => {})

vi.mock('../repositories/user.repository', () => ({
  UserRepository: class {
    getUnique = getUniqueMock
  },
}))

vi.mock('../lib/dispatch-email-auth-code', () => ({
  dispatchEmailAuthCode: dispatchEmailAuthCodeMock,
}))

vi.mock('../../../services/auth/password', () => ({
  burnDecoyDerivation: burnDecoyDerivationMock,
}))

const { EmailForgotPasswordUseCase } = await import('./email-forgot-password.use-case')

const log = { info: vi.fn(), warn: vi.fn(), error: vi.fn() } as unknown as FastifyBaseLogger

const EMAIL = 'someone@example.com'

const confirmedRow = {
  id: 'user-1',
  email: EMAIL,
  passwordHash: 'stored-hash',
  emailVerifiedAt: new Date('2026-09-14T00:00:00.000Z'),
  language: 'es',
}

const forgot = (overrides: Record<string, unknown> = {}) =>
  new EmailForgotPasswordUseCase().execute({ email: EMAIL, ...overrides } as never, log)

describe('[EmailForgotPasswordUseCase]', () => {
  beforeEach(() => {
    getUniqueMock.mockReset().mockResolvedValue(confirmedRow)
    dispatchEmailAuthCodeMock.mockReset().mockResolvedValue(true)
    burnDecoyDerivationMock.mockReset().mockResolvedValue(undefined)
  })

  it('Given a confirmed password account, should issue a reset code in that account language', async () => {
    await forgot()

    expect(dispatchEmailAuthCodeMock).toHaveBeenCalledWith(
      expect.objectContaining({ userId: 'user-1', purpose: 'reset', locale: 'es', to: EMAIL }),
    )
  })

  it('Given no account for the address, should do nothing at all', async () => {
    getUniqueMock.mockResolvedValue(null)

    await expect(forgot()).resolves.toBeUndefined()

    expect(dispatchEmailAuthCodeMock).not.toHaveBeenCalled()
  })

  it('Given a provider-only account, should do nothing — there is no password to recover', async () => {
    getUniqueMock.mockResolvedValue({ ...confirmedRow, passwordHash: null, googleId: 'google-1' })

    await expect(forgot()).resolves.toBeUndefined()

    expect(dispatchEmailAuthCodeMock).not.toHaveBeenCalled()
  })

  it('Given a password account whose address was never confirmed, should do nothing — recovery is not a way past confirmation', async () => {
    getUniqueMock.mockResolvedValue({ ...confirmedRow, emailVerifiedAt: null })

    await expect(forgot()).resolves.toBeUndefined()

    expect(dispatchEmailAuthCodeMock).not.toHaveBeenCalled()
  })

  it('Given every branch, should resolve with nothing so the 204 enumerates no address', async () => {
    const branches = [
      null,
      confirmedRow,
      { ...confirmedRow, passwordHash: null },
      { ...confirmedRow, emailVerifiedAt: null },
    ]

    for (const row of branches) {
      getUniqueMock.mockResolvedValue(row)
      await expect(forgot()).resolves.toBeUndefined()
    }
  })

  it('Given a mixed-case address, should normalize it before the lookup', async () => {
    await forgot({ email: 'SomeOne@Example.COM' })

    expect(getUniqueMock).toHaveBeenCalledWith({ where: { email: EMAIL } })
  })

  // The endpoint exists to refuse the question "does this address have a Tides
  // account". Answering it in the timing is the same disclosure as answering it
  // in the body. Asserted as a call, never as a clock.
  describe('the timing answers nothing either', () => {
    it('Given every branch, should perform exactly one key derivation', async () => {
      const branches = [
        null,
        confirmedRow,
        { ...confirmedRow, passwordHash: null },
        { ...confirmedRow, emailVerifiedAt: null },
      ]

      for (const row of branches) {
        burnDecoyDerivationMock.mockClear()
        getUniqueMock.mockResolvedValue(row)
        await forgot()
        expect(burnDecoyDerivationMock).toHaveBeenCalledTimes(1)
      }
    })

    it('Given an unknown address, should derive before it has even looked the address up', async () => {
      getUniqueMock.mockResolvedValue(null)

      await forgot()

      expect(burnDecoyDerivationMock.mock.invocationCallOrder[0]).toBeLessThan(
        getUniqueMock.mock.invocationCallOrder[0] ?? 0,
      )
    })
  })
})
