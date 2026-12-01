import type { FastifyBaseLogger } from 'fastify'
import { describe, it, expect, vi, beforeEach } from 'vitest'

const getUniqueMock = vi.fn()
const deleteMock = vi.fn(async () => ({}))
const revokeAppleRefreshTokenMock = vi.fn(async () => true)
const isAppleRevocationConfiguredMock = vi.fn(() => true)

vi.mock('../../auth/repositories/user.repository', () => ({
  UserRepository: class {
    getUnique = getUniqueMock
    delete = deleteMock
  },
}))

vi.mock('../../../services/auth/apple', () => ({
  revokeAppleRefreshToken: revokeAppleRefreshTokenMock,
  isAppleRevocationConfigured: isAppleRevocationConfiguredMock,
}))

const { DeleteMeUseCase } = await import('./delete-me.use-case')

const USER_ID = 'user-1'

const logger = () => {
  const error = vi.fn()
  return { error, asFastifyLogger: { error } as unknown as FastifyBaseLogger }
}

describe('[DeleteMeUseCase]', () => {
  beforeEach(() => {
    getUniqueMock.mockReset().mockResolvedValue({ appleRefreshToken: null })
    deleteMock.mockReset().mockResolvedValue({})
    revokeAppleRefreshTokenMock.mockReset().mockResolvedValue(true)
    isAppleRevocationConfiguredMock.mockReset().mockReturnValue(true)
  })

  it('Given a stored Apple refresh token and configured revocation, should revoke it and then delete the user', async () => {
    getUniqueMock.mockResolvedValue({ appleRefreshToken: 'apple-refresh-1' })

    await new DeleteMeUseCase().execute(USER_ID)

    expect(revokeAppleRefreshTokenMock).toHaveBeenCalledWith('apple-refresh-1')
    expect(deleteMock).toHaveBeenCalledWith({ where: { id: USER_ID } })
    expect(revokeAppleRefreshTokenMock.mock.invocationCallOrder[0]).toBeLessThan(
      deleteMock.mock.invocationCallOrder[0] as number,
    )
  })

  it('Given the revoke fails, should still delete the user and log the failure', async () => {
    getUniqueMock.mockResolvedValue({ appleRefreshToken: 'apple-refresh-1' })
    revokeAppleRefreshTokenMock.mockResolvedValue(false)
    const log = logger()

    await new DeleteMeUseCase().execute(USER_ID, log.asFastifyLogger)

    expect(deleteMock).toHaveBeenCalledWith({ where: { id: USER_ID } })
    expect(log.error).toHaveBeenCalledTimes(1)
    expect(log.error.mock.calls[0]?.[0]).toContain('APPLE_REVOKE_FAILED')
    expect(log.error.mock.calls[0]?.[0]).toContain(USER_ID)
  })

  it('Given revocation credentials are not configured, should still delete the user and log the failure', async () => {
    getUniqueMock.mockResolvedValue({ appleRefreshToken: 'apple-refresh-1' })
    isAppleRevocationConfiguredMock.mockReturnValue(false)
    const log = logger()

    await new DeleteMeUseCase().execute(USER_ID, log.asFastifyLogger)

    expect(revokeAppleRefreshTokenMock).not.toHaveBeenCalled()
    expect(deleteMock).toHaveBeenCalledWith({ where: { id: USER_ID } })
    expect(log.error).toHaveBeenCalledTimes(1)
    expect(log.error.mock.calls[0]?.[0]).toContain('APPLE_REVOKE_FAILED')
  })

  it('Given no stored Apple refresh token, should delete the user without calling Apple', async () => {
    getUniqueMock.mockResolvedValue({ appleRefreshToken: null })
    const log = logger()

    await new DeleteMeUseCase().execute(USER_ID, log.asFastifyLogger)

    expect(revokeAppleRefreshTokenMock).not.toHaveBeenCalled()
    expect(isAppleRevocationConfiguredMock).not.toHaveBeenCalled()
    expect(deleteMock).toHaveBeenCalledWith({ where: { id: USER_ID } })
    expect(log.error).not.toHaveBeenCalled()
  })

  it('Given the row is already gone, should swallow the P2025 and resolve', async () => {
    deleteMock.mockRejectedValue(Object.assign(new Error('not found'), { code: 'P2025' }))

    await expect(new DeleteMeUseCase().execute(USER_ID)).resolves.toBeUndefined()
  })

  it('Given the delete fails for any other reason, should raise USER_DELETE_FAILED', async () => {
    deleteMock.mockRejectedValue(new Error('connection reset'))

    await expect(new DeleteMeUseCase().execute(USER_ID)).rejects.toMatchObject({
      code: 'USER_DELETE_FAILED',
      statusCode: 500,
    })
  })
})


describe('[DeleteMeUseCase.executeIfStillDue]', () => {
  const due = { termsDeclinedAt: { lt: new Date('2026-10-01T00:00:00.000Z') }, termsAcceptedVersion: null }

  beforeEach(() => {
    getUniqueMock.mockReset()
    deleteMock.mockReset().mockResolvedValue({ appleRefreshToken: 'apple-refresh-1' })
    revokeAppleRefreshTokenMock.mockReset().mockResolvedValue(true)
    isAppleRevocationConfiguredMock.mockReset().mockReturnValue(true)
  })

  it('Given a still-due account, should delete with the eligibility predicate before revoking its token', async () => {
    expect(await new DeleteMeUseCase().executeIfStillDue(USER_ID, due)).toBe(true)

    expect(deleteMock).toHaveBeenCalledWith({ where: { id: USER_ID, AND: [due] } })
    expect(revokeAppleRefreshTokenMock).toHaveBeenCalledWith('apple-refresh-1')
    expect(deleteMock.mock.invocationCallOrder[0]).toBeLessThan(revokeAppleRefreshTokenMock.mock.invocationCallOrder[0]!)
    expect(getUniqueMock).not.toHaveBeenCalled()
  })

  it('Given acceptance after selection, should skip deletion and never revoke the preserved account token', async () => {
    deleteMock.mockRejectedValue(Object.assign(new Error('predicate no longer matches'), { code: 'P2025' }))

    expect(await new DeleteMeUseCase().executeIfStillDue(USER_ID, due)).toBe(false)

    expect(deleteMock).toHaveBeenCalledWith({ where: { id: USER_ID, AND: [due] } })
    expect(getUniqueMock).not.toHaveBeenCalled()
    expect(revokeAppleRefreshTokenMock).not.toHaveBeenCalled()
  })

  it('Given Apple rejects revocation, should still report the successful deletion and log the failure', async () => {
    revokeAppleRefreshTokenMock.mockResolvedValue(false)
    const log = logger()

    expect(await new DeleteMeUseCase().executeIfStillDue(USER_ID, due, log.asFastifyLogger)).toBe(true)
    expect(log.error).toHaveBeenCalledTimes(1)
  })

  it('Given a database failure, should reject without revoking the account token', async () => {
    deleteMock.mockRejectedValue(new Error('db down'))

    await expect(new DeleteMeUseCase().executeIfStillDue(USER_ID, due)).rejects.toThrow('db down')
    expect(revokeAppleRefreshTokenMock).not.toHaveBeenCalled()
  })
})
