import type { FastifyReply, FastifyRequest } from 'fastify'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  verifyAccessToken: vi.fn(),
  getUnique: vi.fn(),
  updateMany: vi.fn(),
  recordClientSighting: vi.fn(),
}))

vi.mock('./jwt', () => ({ verifyAccessToken: mocks.verifyAccessToken }))
vi.mock('../../modules/auth/repositories/user.repository', () => ({
  UserRepository: class {
    getUnique = mocks.getUnique
  },
}))
vi.mock('../../modules/auth/repositories/session.repository', () => ({
  SessionRepository: class {
    updateMany = mocks.updateMany
  },
}))
vi.mock('./client-sighting', () => ({ recordClientSighting: mocks.recordClientSighting }))

const { authMiddleware } = await import('./auth.middleware')

const headers = {
  authorization: 'Bearer good-token',
  'x-tides-features': 'dreams',
  'x-tides-platform': 'ios',
  'x-tides-app-version': '1.1.0',
}

const authenticate = async (): Promise<FastifyRequest> => {
  const request = { headers } as unknown as FastifyRequest
  await authMiddleware.call(undefined as never, request, {} as FastifyReply)
  return request
}

const settle = () => new Promise((resolve) => setImmediate(resolve))

describe('[authMiddleware] client sighting', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.verifyAccessToken.mockResolvedValue({ userId: 'user-1', tokenVersion: 3 })
    mocks.getUnique.mockResolvedValue({ tokenVersion: 3 })
  })

  it('Given the throttled touch updated a session, should record the sighting from the request headers', async () => {
    mocks.updateMany.mockResolvedValue({ count: 2 })

    const request = await authenticate()
    await settle()

    expect(request.user).toEqual({ id: 'user-1' })
    expect(mocks.recordClientSighting).toHaveBeenCalledTimes(1)
    expect(mocks.recordClientSighting).toHaveBeenCalledWith('user-1', headers)
  })

  it('Given the touch was throttled and updated nothing, should not record a sighting', async () => {
    mocks.updateMany.mockResolvedValue({ count: 0 })

    await authenticate()
    await settle()

    expect(mocks.recordClientSighting).not.toHaveBeenCalled()
  })

  it('Given the touch fails, should still authenticate and record nothing', async () => {
    mocks.updateMany.mockRejectedValue(new Error('db down'))

    const request = await authenticate()
    await settle()

    expect(request.user).toEqual({ id: 'user-1' })
    expect(mocks.recordClientSighting).not.toHaveBeenCalled()
  })

  it('Given the touch is still pending, should not hold the request on it', async () => {
    mocks.updateMany.mockReturnValue(new Promise(() => {}))

    const request = await authenticate()

    expect(request.user).toEqual({ id: 'user-1' })
  })
})
