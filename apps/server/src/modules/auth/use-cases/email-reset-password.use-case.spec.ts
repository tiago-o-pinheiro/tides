import { beforeEach, describe, expect, it, vi } from 'vitest'
import '../../../core/typebox/register-formats'

const txFindUniqueMock = vi.fn()
const txUpdateMock = vi.fn(async (_args: { where: unknown; data: Record<string, unknown> }) => ({}))
const txSessionDeleteManyMock = vi.fn(async () => ({ count: 2 }))
const redeemEmailAuthCodeMock = vi.fn(async () => true)
const hashPasswordMock = vi.fn(async (password: string) => `hashed:${password}`)

vi.mock('../repositories/user.repository', () => ({
  UserRepository: class {
    transaction = async (fn: (tx: unknown) => Promise<unknown>) =>
      fn({
        user: { findUnique: txFindUniqueMock, update: txUpdateMock },
        session: { deleteMany: txSessionDeleteManyMock },
      })
  },
}))

vi.mock('../lib/email-auth-token', () => ({
  redeemEmailAuthCode: redeemEmailAuthCodeMock,
}))

vi.mock('../../../services/auth/password', async () => {
  const actual = await vi.importActual<typeof import('../../../services/auth/password')>(
    '../../../services/auth/password',
  )
  return { ...actual, hashPassword: hashPasswordMock }
})

const { EmailResetPasswordUseCase } = await import('./email-reset-password.use-case')

const EMAIL = 'someone@example.com'
const CODE = '048173'
const NEW_PASSWORD = 'a longer evening'

const confirmedRow = {
  id: 'user-1',
  email: EMAIL,
  passwordHash: 'old-hash',
  emailVerifiedAt: new Date('2026-09-14T00:00:00.000Z'),
  tokenVersion: 3,
}

const reset = (overrides: Record<string, unknown> = {}) =>
  new EmailResetPasswordUseCase().execute({
    email: EMAIL,
    code: CODE,
    password: NEW_PASSWORD,
    ...overrides,
  } as never)

describe('[EmailResetPasswordUseCase]', () => {
  beforeEach(() => {
    txFindUniqueMock.mockReset().mockResolvedValue(confirmedRow)
    txUpdateMock.mockReset().mockResolvedValue({})
    txSessionDeleteManyMock.mockReset().mockResolvedValue({ count: 2 })
    redeemEmailAuthCodeMock.mockReset().mockResolvedValue(true)
    hashPasswordMock.mockClear()
  })

  it('Given the right code, should write the new hash and stamp when it happened', async () => {
    await expect(reset()).resolves.toBeUndefined()

    const { data } = txUpdateMock.mock.calls[0]?.[0] as { data: Record<string, unknown> }
    expect(data.passwordHash).toBe(`hashed:${NEW_PASSWORD}`)
    expect(data.passwordUpdatedAt).toBeInstanceOf(Date)
  })

  it('Given a completed reset, should bump tokenVersion so every access token already issued stops working', async () => {
    await reset()

    const { data } = txUpdateMock.mock.calls[0]?.[0] as { data: Record<string, unknown> }
    expect(data.tokenVersion).toEqual({ increment: 1 })
  })

  it('Given a completed reset, should delete every session so no refresh token can mint a new one', async () => {
    await reset()

    expect(txSessionDeleteManyMock).toHaveBeenCalledWith({ where: { userId: 'user-1' } })
  })

  it('Given a wrong or spent code, should refuse and leave the password, tokenVersion and sessions alone', async () => {
    redeemEmailAuthCodeMock.mockResolvedValue(false)

    await expect(reset()).rejects.toMatchObject({
      code: 'EMAIL_CODE_INVALID',
      statusCode: 400,
    })

    expect(txUpdateMock).not.toHaveBeenCalled()
    expect(txSessionDeleteManyMock).not.toHaveBeenCalled()
  })

  it('Given a reset code, should never accept a verify code in its place', async () => {
    await reset()

    expect(redeemEmailAuthCodeMock).toHaveBeenCalledWith(
      expect.anything(),
      'user-1',
      'reset',
      CODE,
    )
  })

  it('Given no account for the address, should refuse without redeeming anything', async () => {
    txFindUniqueMock.mockResolvedValue(null)

    await expect(reset()).rejects.toMatchObject({ code: 'EMAIL_CODE_INVALID' })

    expect(redeemEmailAuthCodeMock).not.toHaveBeenCalled()
  })

  it('Given an account whose address was never confirmed, should refuse', async () => {
    txFindUniqueMock.mockResolvedValue({ ...confirmedRow, emailVerifiedAt: null })

    await expect(reset()).rejects.toMatchObject({ code: 'EMAIL_CODE_INVALID' })

    expect(redeemEmailAuthCodeMock).not.toHaveBeenCalled()
  })

  it('Given a password from the deny-list, should refuse before touching the database', async () => {
    await expect(reset({ password: 'password123' })).rejects.toMatchObject({
      code: 'PASSWORD_TOO_COMMON',
      statusCode: 422,
    })

    expect(txFindUniqueMock).not.toHaveBeenCalled()
  })

  it('Given the new password is the address itself, should refuse it', async () => {
    await expect(reset({ password: EMAIL })).rejects.toMatchObject({
      code: 'PASSWORD_LOOKS_LIKE_EMAIL',
    })
  })

  it('Given a mixed-case address, should normalize it before the lookup', async () => {
    await reset({ email: 'SomeOne@Example.COM' })

    expect(txFindUniqueMock).toHaveBeenCalledWith({ where: { email: EMAIL } })
  })
})
