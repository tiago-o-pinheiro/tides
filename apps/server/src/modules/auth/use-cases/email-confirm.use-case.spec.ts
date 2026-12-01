import { beforeEach, describe, expect, it, vi } from 'vitest'
import '../../../core/typebox/register-formats'

const txFindUniqueMock = vi.fn()
const txUpdateMock = vi.fn()
const matchEmailAuthCodeMock = vi.fn()
const consumeEmailAuthTokenMock = vi.fn(async () => true)
const spendCandidatePasswordAttemptMock = vi.fn(async () => {})
const verifyPasswordMock = vi.fn(async (_password: string, _hash: string) => true)
const issueAuthSessionMock = vi.fn(async () => ({
  accessToken: 'access-token',
  refreshToken: 'refresh-token',
  user: { id: 'user-1' },
}))
const enqueueMemoryBackfillMock = vi.fn(async () => {})

vi.mock('../repositories/user.repository', () => ({
  UserRepository: class {
    transaction = async (fn: (tx: unknown) => Promise<unknown>) =>
      fn({ user: { findUnique: txFindUniqueMock, update: txUpdateMock } })
  },
}))

vi.mock('../lib/email-auth-token', () => ({
  matchEmailAuthCode: matchEmailAuthCodeMock,
  consumeEmailAuthToken: consumeEmailAuthTokenMock,
  spendCandidatePasswordAttempt: spendCandidatePasswordAttemptMock,
}))

vi.mock('../../../services/auth/password', () => ({
  verifyPassword: verifyPasswordMock,
}))

vi.mock('../lib/issue-auth-session', () => ({
  issueAuthSession: issueAuthSessionMock,
}))

vi.mock('../../../services/memory-backfill/memory-backfill', () => ({
  enqueueMemoryBackfill: enqueueMemoryBackfillMock,
}))

const { EmailConfirmUseCase } = await import('./email-confirm.use-case')

const EMAIL = 'someone@example.com'
const CODE = '048173'
const PASSWORD = 'a quiet afternoon'
const CANDIDATE_HASH = 'scrypt$65536$8$1$c2FsdA$aGFzaA'

const pendingRow = {
  id: 'user-1',
  email: EMAIL,
  googleId: null,
  appleId: null,
  passwordHash: null,
  emailVerifiedAt: null,
  language: 'es',
}

const matchedToken = { id: 'token-1', candidatePasswordHash: CANDIDATE_HASH }

const confirm = (overrides: Record<string, unknown> = {}) =>
  new EmailConfirmUseCase().execute({
    email: EMAIL,
    code: CODE,
    password: PASSWORD,
    ...overrides,
  } as never)

describe('[EmailConfirmUseCase]', () => {
  beforeEach(() => {
    txFindUniqueMock.mockReset().mockResolvedValue(pendingRow)
    txUpdateMock.mockReset().mockImplementation(async ({ data }: { data: Record<string, unknown> }) => ({
      ...pendingRow,
      ...data,
    }))
    matchEmailAuthCodeMock.mockReset().mockResolvedValue(matchedToken)
    consumeEmailAuthTokenMock.mockReset().mockResolvedValue(true)
    spendCandidatePasswordAttemptMock.mockReset().mockResolvedValue(undefined)
    verifyPasswordMock.mockReset().mockResolvedValue(true)
    issueAuthSessionMock.mockClear()
    enqueueMemoryBackfillMock.mockReset().mockResolvedValue(undefined)
  })

  it('Given the right code and the password it was issued for, should write the password, stamp the confirmation and return a session', async () => {
    const session = await confirm()

    const { data } = txUpdateMock.mock.calls[0]?.[0] as { data: Record<string, unknown> }
    expect(data.passwordHash).toBe(CANDIDATE_HASH)
    expect(data.passwordUpdatedAt).toBeInstanceOf(Date)
    expect(data.emailVerifiedAt).toBeInstanceOf(Date)
    expect(session.accessToken).toBe('access-token')
  })

  it('Given the account opens, should activate the password the token carried, never one stored on the row', async () => {
    await confirm()

    expect(verifyPasswordMock).toHaveBeenCalledWith(PASSWORD, CANDIDATE_HASH)
  })

  it('Given a confirmation, should return the same session shape every other provider returns', async () => {
    await confirm()

    expect(issueAuthSessionMock).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'user-1', emailVerifiedAt: expect.any(Date) }),
    )
  })

  it('Given the account becomes real, should enqueue the trial-start backfill without awaiting it', async () => {
    enqueueMemoryBackfillMock.mockReturnValue(new Promise(() => {}))

    await expect(confirm()).resolves.toBeDefined()

    expect(enqueueMemoryBackfillMock).toHaveBeenCalledWith('user-1', 'trial-start')
  })

  describe('the code and the password are accounted for separately', () => {
    it("Given a right code and a wrong password, should answer the credentials error — the confirm screen has to say which field to fix", async () => {
      verifyPasswordMock.mockResolvedValue(false)

      await expect(confirm()).rejects.toMatchObject({
        code: 'EMAIL_CREDENTIALS_INVALID',
        statusCode: 401,
      })
    })

    it('Given a wrong password, should spend a password try and never the code — a typo must not destroy a code that cannot be resent for five minutes', async () => {
      verifyPasswordMock.mockResolvedValue(false)

      await expect(confirm()).rejects.toThrow()

      expect(spendCandidatePasswordAttemptMock).toHaveBeenCalledWith(
        expect.anything(),
        'token-1',
      )
      expect(consumeEmailAuthTokenMock).not.toHaveBeenCalled()
    })

    it('Given a wrong password, should open nothing', async () => {
      verifyPasswordMock.mockResolvedValue(false)

      await expect(confirm()).rejects.toThrow()

      expect(txUpdateMock).not.toHaveBeenCalled()
      expect(enqueueMemoryBackfillMock).not.toHaveBeenCalled()
      expect(issueAuthSessionMock).not.toHaveBeenCalled()
    })

    it('Given a wrong code, should answer the code error and never reach a key derivation', async () => {
      matchEmailAuthCodeMock.mockResolvedValue(null)

      await expect(confirm()).rejects.toMatchObject({
        code: 'EMAIL_CODE_INVALID',
        statusCode: 400,
      })

      expect(verifyPasswordMock).not.toHaveBeenCalled()
      expect(spendCandidatePasswordAttemptMock).not.toHaveBeenCalled()
    })
  })

  describe('the password is bound to the code, not to the row', () => {
    it('Given a token carrying no candidate password, should refuse rather than open an account onto nothing', async () => {
      matchEmailAuthCodeMock.mockResolvedValue({ id: 'token-1', candidatePasswordHash: null })

      await expect(confirm()).rejects.toMatchObject({ code: 'EMAIL_CODE_INVALID' })

      expect(txUpdateMock).not.toHaveBeenCalled()
    })

    // The takeover this whole design exists to prevent: a stranger registers
    // the address first, the real owner registers it second and confirms from
    // their own mailbox. Only the newest registration's password can open it,
    // and issuing that token consumed the stranger's.
    it("Given the newest registration's token, should open on that password and refuse the earlier stranger's", async () => {
      const ownersHash = 'scrypt$65536$8$1$b3duZXI$b3duZXI'
      matchEmailAuthCodeMock.mockResolvedValue({
        id: 'token-2',
        candidatePasswordHash: ownersHash,
      })
      verifyPasswordMock.mockImplementation(async (_password, hash) => hash === ownersHash)

      await confirm()

      const { data } = txUpdateMock.mock.calls[0]?.[0] as { data: Record<string, unknown> }
      expect(data.passwordHash).toBe(ownersHash)
      expect(data.passwordHash).not.toBe(CANDIDATE_HASH)
    })

    it("Given the stranger's password against the owner's token, should refuse", async () => {
      matchEmailAuthCodeMock.mockResolvedValue({
        id: 'token-2',
        candidatePasswordHash: 'scrypt$65536$8$1$b3duZXI$b3duZXI',
      })
      verifyPasswordMock.mockResolvedValue(false)

      await expect(confirm()).rejects.toMatchObject({ code: 'EMAIL_CREDENTIALS_INVALID' })

      expect(txUpdateMock).not.toHaveBeenCalled()
    })
  })

  it('Given the token was consumed between the match and the write, should refuse rather than open twice', async () => {
    consumeEmailAuthTokenMock.mockResolvedValue(false)

    await expect(confirm()).rejects.toMatchObject({ code: 'EMAIL_CODE_INVALID' })

    expect(txUpdateMock).not.toHaveBeenCalled()
  })

  it('Given no account for the address, should refuse without redeeming anything', async () => {
    txFindUniqueMock.mockResolvedValue(null)

    await expect(confirm()).rejects.toMatchObject({ code: 'EMAIL_CODE_INVALID' })

    expect(matchEmailAuthCodeMock).not.toHaveBeenCalled()
  })

  it('Given a provider account, should refuse — a confirmation may never touch a Google or Apple row', async () => {
    txFindUniqueMock.mockResolvedValue({ ...pendingRow, googleId: 'google-1' })

    await expect(confirm()).rejects.toMatchObject({ code: 'EMAIL_CODE_INVALID' })

    expect(matchEmailAuthCodeMock).not.toHaveBeenCalled()
  })

  it('Given an already-confirmed account, should refuse rather than mint a session from a stale code', async () => {
    txFindUniqueMock.mockResolvedValue({ ...pendingRow, emailVerifiedAt: new Date() })

    await expect(confirm()).rejects.toMatchObject({ code: 'EMAIL_CODE_INVALID' })

    expect(matchEmailAuthCodeMock).not.toHaveBeenCalled()
    expect(enqueueMemoryBackfillMock).not.toHaveBeenCalled()
  })

  it('Given a verify code, should never accept a reset code in its place', async () => {
    await confirm()

    expect(matchEmailAuthCodeMock).toHaveBeenCalledWith(
      expect.anything(),
      'user-1',
      'verify',
      CODE,
    )
  })

  it('Given a mixed-case address, should normalize it before the lookup', async () => {
    await confirm({ email: 'SomeOne@Example.COM' })

    expect(txFindUniqueMock).toHaveBeenCalledWith({ where: { email: EMAIL } })
  })
})
