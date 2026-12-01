import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import type { FastifyBaseLogger } from 'fastify'
import { startSessionSweep, sweepStaleSessions } from './session-sweep'

const mocks = vi.hoisted(() => ({
  deleteMany: vi.fn(),
}))

vi.mock('../../modules/auth/repositories/session.repository', () => ({
  SessionRepository: class {
    deleteMany = mocks.deleteMany
  },
}))

const buildLog = (): FastifyBaseLogger =>
  ({ info: vi.fn(), error: vi.fn() }) as unknown as FastifyBaseLogger

describe('[sweepStaleSessions]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-07-01T12:00:00.000Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given stale sessions, should delete rows expired or revoked more than 30 days ago and log the count', async () => {
    mocks.deleteMany.mockResolvedValue({ count: 3 })
    const log = buildLog()

    await sweepStaleSessions(log)

    const cutoff = new Date('2026-06-01T12:00:00.000Z')
    expect(mocks.deleteMany).toHaveBeenCalledWith({
      where: {
        OR: [{ expiresAt: { lt: cutoff } }, { revokedAt: { lt: cutoff } }],
      },
    })
    expect(log.info).toHaveBeenCalledWith(
      {
        event: 'session.sweep.completed',
        deletedCount: 3,
        cutoff: cutoff.toISOString(),
      },
      'Session sweep completed',
    )
  })

  it('Given a repository failure, should log session.sweep.failed and not throw', async () => {
    const failure = new Error('db down')
    mocks.deleteMany.mockRejectedValue(failure)
    const log = buildLog()

    await expect(sweepStaleSessions(log)).resolves.toBeUndefined()

    expect(log.error).toHaveBeenCalledWith(
      { event: 'session.sweep.failed', err: failure },
      'Session sweep failed',
    )
  })
})

describe('[startSessionSweep]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-07-01T12:00:00.000Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given startup, should sweep immediately and again every 24 hours', async () => {
    mocks.deleteMany.mockResolvedValue({ count: 0 })
    const log = buildLog()

    const interval = startSessionSweep(log)
    expect(mocks.deleteMany).toHaveBeenCalledTimes(1)

    await vi.advanceTimersByTimeAsync(24 * 60 * 60 * 1000)
    expect(mocks.deleteMany).toHaveBeenCalledTimes(2)

    clearInterval(interval)
  })
})
