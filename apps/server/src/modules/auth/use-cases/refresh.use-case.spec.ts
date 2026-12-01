import { describe, it, expect, vi, beforeEach } from 'vitest'

const findUniqueMock = vi.fn()
const sessionUpdateManyMock = vi.fn()
const sessionCreateMock = vi.fn()
const userFindUniqueMock = vi.fn()
const userUpdateMock = vi.fn()
const signAccessTokenMock = vi.fn(async () => 'new-access-token')
const signRefreshTokenMock = vi.fn(() => ({ token: 'new-refresh-token', hash: 'new-refresh-hash' }))

vi.mock('../repositories/session.repository', () => ({
  SessionRepository: class {
    transaction = async (fn: (tx: unknown) => Promise<unknown>) =>
      fn({
        session: {
          findUnique: findUniqueMock,
          updateMany: sessionUpdateManyMock,
          create: sessionCreateMock,
        },
        user: {
          findUnique: userFindUniqueMock,
          update: userUpdateMock,
        },
      })
  },
}))

vi.mock('../../../services/auth/jwt', () => ({
  hashToken: (token: string) => `hash(${token})`,
  signAccessToken: signAccessTokenMock,
  signRefreshToken: signRefreshTokenMock,
}))

const { RefreshUseCase } = await import('./refresh.use-case')

const SESSION_ID = 'session-1'
const USER_ID = 'user-1'

const existingSessionRow = (overrides: Record<string, unknown> = {}) => ({
  id: SESSION_ID,
  userId: USER_ID,
  refreshTokenHash: 'hash(the-refresh-token)',
  expiresAt: new Date(Date.now() + 60_000),
  revokedAt: null,
  ...overrides,
})

describe('[RefreshUseCase]', () => {
  beforeEach(() => {
    findUniqueMock.mockReset()
    sessionUpdateManyMock.mockReset()
    sessionCreateMock.mockReset().mockResolvedValue({})
    userFindUniqueMock.mockReset().mockResolvedValue({ tokenVersion: 0 })
    userUpdateMock.mockReset().mockResolvedValue({})
    signAccessTokenMock.mockReset().mockResolvedValue('new-access-token')
    signRefreshTokenMock.mockReset().mockReturnValue({ token: 'new-refresh-token', hash: 'new-refresh-hash' })
  })

  it('Given a valid, unrevoked refresh token, should rotate it and return a fresh token pair', async () => {
    findUniqueMock.mockResolvedValue(existingSessionRow())
    sessionUpdateManyMock.mockResolvedValue({ count: 1 })

    const result = await new RefreshUseCase().execute({ refreshToken: 'the-refresh-token' })

    expect(result).toEqual({ accessToken: 'new-access-token', refreshToken: 'new-refresh-token' })
    expect(sessionCreateMock).toHaveBeenCalledTimes(1)
    expect(userUpdateMock).not.toHaveBeenCalled()
  })

  it('Given two concurrent refreshes of the same token, should let exactly one rotation win, leave the winner session unrevoked, and not bump tokenVersion for the loser', async () => {
    findUniqueMock.mockResolvedValue(existingSessionRow())
    const claimedIds = new Set<string>()
    sessionUpdateManyMock.mockImplementation(async ({ where }: { where: { id?: string } }) => {
      if (!where.id) return { count: 1 }
      if (claimedIds.has(where.id)) return { count: 0 }
      claimedIds.add(where.id)
      return { count: 1 }
    })

    const useCase = new RefreshUseCase()
    const results = await Promise.allSettled([
      useCase.execute({ refreshToken: 'the-refresh-token' }),
      useCase.execute({ refreshToken: 'the-refresh-token' }),
    ])

    const fulfilled = results.filter((result) => result.status === 'fulfilled')
    const rejected = results.filter((result) => result.status === 'rejected')
    expect(fulfilled).toHaveLength(1)
    expect(rejected).toHaveLength(1)
    expect((rejected[0] as PromiseRejectedResult).reason).toMatchObject({ code: 'SESSION_INVALID' })

    expect(sessionCreateMock).toHaveBeenCalledTimes(1)

    const familyRevokeCalls = sessionUpdateManyMock.mock.calls.filter(
      (call) => !(call[0] as { where: { id?: string } }).where.id,
    )
    expect(familyRevokeCalls).toHaveLength(0)
    expect(userUpdateMock).not.toHaveBeenCalled()
  })

  it('Given an already-revoked refresh token is presented again, should revoke the session family and bump tokenVersion', async () => {
    findUniqueMock.mockResolvedValue(existingSessionRow({ revokedAt: new Date() }))

    await expect(
      new RefreshUseCase().execute({ refreshToken: 'the-refresh-token' }),
    ).rejects.toMatchObject({ code: 'SESSION_INVALID' })

    expect(sessionUpdateManyMock).toHaveBeenCalledWith({
      where: { userId: USER_ID, revokedAt: null },
      data: { revokedAt: expect.any(Date) },
    })
    expect(userUpdateMock).toHaveBeenCalledTimes(1)
    expect(userUpdateMock).toHaveBeenCalledWith({
      where: { id: USER_ID },
      data: { tokenVersion: { increment: 1 } },
    })
    expect(sessionCreateMock).not.toHaveBeenCalled()
  })
})
