import type { FastifyBaseLogger } from 'fastify'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import '../../../core/typebox/register-formats'

const getUniqueMock = vi.fn()
const verifyPasswordMock = vi.fn(async () => true)
const verifyPasswordAgainstDecoyMock = vi.fn(async () => false as const)
const dispatchEmailAuthCodeMock = vi.fn(async (_params: { candidatePasswordHash?: string | null }) => true)
const issueAuthSessionMock = vi.fn(async () => ({
  accessToken: 'access-token',
  refreshToken: 'refresh-token',
  user: { id: 'user-1' },
}))

vi.mock('../repositories/user.repository', () => ({
  UserRepository: class {
    getUnique = getUniqueMock
  },
}))

vi.mock('../../../services/auth/password', () => ({
  verifyPassword: verifyPasswordMock,
  verifyPasswordAgainstDecoy: verifyPasswordAgainstDecoyMock,
}))

vi.mock('../lib/dispatch-email-auth-code', () => ({
  dispatchEmailAuthCode: dispatchEmailAuthCodeMock,
}))

vi.mock('../lib/issue-auth-session', () => ({
  issueAuthSession: issueAuthSessionMock,
}))

const { EmailLoginUseCase } = await import('./email-login.use-case')

const log = { info: vi.fn(), warn: vi.fn(), error: vi.fn() } as unknown as FastifyBaseLogger

const EMAIL = 'someone@example.com'
const PASSWORD = 'a quiet afternoon'

const confirmedRow = {
  id: 'user-1',
  email: EMAIL,
  passwordHash: 'stored-hash',
  emailVerifiedAt: new Date('2026-09-14T00:00:00.000Z'),
  language: 'pt-br',
}

const login = (overrides: Record<string, unknown> = {}) =>
  new EmailLoginUseCase().execute({ email: EMAIL, password: PASSWORD, ...overrides } as never, log)

describe('[EmailLoginUseCase]', () => {
  beforeEach(() => {
    getUniqueMock.mockReset().mockResolvedValue(confirmedRow)
    verifyPasswordMock.mockReset().mockResolvedValue(true)
    verifyPasswordAgainstDecoyMock.mockReset().mockResolvedValue(false)
    dispatchEmailAuthCodeMock.mockReset().mockResolvedValue(true)
    issueAuthSessionMock.mockClear()
  })

  it('Given the right password on a confirmed account, should return a session', async () => {
    const session = await login()

    expect(session.accessToken).toBe('access-token')
    expect(verifyPasswordMock).toHaveBeenCalledWith(PASSWORD, 'stored-hash')
    expect(issueAuthSessionMock).toHaveBeenCalledWith(confirmedRow)
  })

  it('Given a wrong password, should answer the generic credentials error', async () => {
    verifyPasswordMock.mockResolvedValue(false)

    await expect(login()).rejects.toMatchObject({
      code: 'EMAIL_CREDENTIALS_INVALID',
      statusCode: 401,
    })
  })

  it('Given an unconfirmed account and the right password, should never authenticate', async () => {
    getUniqueMock.mockResolvedValue({ ...confirmedRow, emailVerifiedAt: null })

    await expect(login()).rejects.toMatchObject({ code: 'EMAIL_CREDENTIALS_INVALID' })

    expect(issueAuthSessionMock).not.toHaveBeenCalled()
  })

  it('Given an unconfirmed account, should send the confirmation code again so the next step works', async () => {
    getUniqueMock.mockResolvedValue({ ...confirmedRow, emailVerifiedAt: null })

    await expect(login()).rejects.toThrow()
    await Promise.resolve()
    await Promise.resolve()

    expect(dispatchEmailAuthCodeMock).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: 'user-1',
        purpose: 'verify',
        locale: 'pt-br',
        candidatePasswordHash: 'stored-hash',
      }),
    )
  })

  it('Given an unconfirmed account, should bind the hash the submitted password was just verified against, never a stored candidate', async () => {
    getUniqueMock.mockResolvedValue({ ...confirmedRow, emailVerifiedAt: null })

    await expect(login()).rejects.toThrow()
    await Promise.resolve()
    await Promise.resolve()

    const dispatched = dispatchEmailAuthCodeMock.mock.calls[0]?.[0] as {
      candidatePasswordHash: string
    }
    expect(dispatched.candidatePasswordHash).toBe('stored-hash')
  })

  it('Given an unconfirmed account, should answer with the same error a wrong password gets — that it exists is not disclosed', async () => {
    verifyPasswordMock.mockResolvedValue(false)
    const wrongPassword = await login().catch((error: unknown) => error)

    verifyPasswordMock.mockResolvedValue(true)
    getUniqueMock.mockResolvedValue({ ...confirmedRow, emailVerifiedAt: null })
    const unconfirmed = await login().catch((error: unknown) => error)

    expect({ ...(unconfirmed as Error) }).toEqual({ ...(wrongPassword as Error) })
    expect((unconfirmed as Error).message).toBe((wrongPassword as Error).message)
  })

  it('Given no account for the address, should still pay for a key derivation before refusing', async () => {
    getUniqueMock.mockResolvedValue(null)

    await expect(login()).rejects.toMatchObject({ code: 'EMAIL_CREDENTIALS_INVALID' })

    expect(verifyPasswordAgainstDecoyMock).toHaveBeenCalledWith(PASSWORD)
  })

  it('Given a provider-only account with no password, should still pay for a key derivation before refusing', async () => {
    getUniqueMock.mockResolvedValue({ ...confirmedRow, passwordHash: null, googleId: 'google-1' })

    await expect(login()).rejects.toMatchObject({ code: 'EMAIL_CREDENTIALS_INVALID' })

    expect(verifyPasswordAgainstDecoyMock).toHaveBeenCalledWith(PASSWORD)
    expect(verifyPasswordMock).not.toHaveBeenCalled()
  })

  it('Given a wrong password, should never send a confirmation code — a stranger cannot flood the mailbox', async () => {
    verifyPasswordMock.mockResolvedValue(false)
    getUniqueMock.mockResolvedValue({ ...confirmedRow, emailVerifiedAt: null })

    await expect(login()).rejects.toThrow()
    await Promise.resolve()
    await Promise.resolve()

    expect(dispatchEmailAuthCodeMock).not.toHaveBeenCalled()
  })

  it('Given a mixed-case address, should normalize it before the lookup', async () => {
    await login({ email: 'SomeOne@Example.COM' })

    expect(getUniqueMock).toHaveBeenCalledWith({ where: { email: EMAIL } })
  })
})
