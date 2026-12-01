import type { FastifyBaseLogger } from 'fastify'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const purgeExpiredEmailAuthTokensMock = vi.fn(async () => 0)

vi.mock('../../modules/auth/lib/email-auth-token', () => ({
  purgeExpiredEmailAuthTokens: purgeExpiredEmailAuthTokensMock,
}))

const { sweepExpiredEmailAuthTokens } = await import('./email-auth-sweep')

const buildLog = () => {
  const log = { info: vi.fn(), error: vi.fn(), warn: vi.fn(), debug: vi.fn() }
  return log as unknown as FastifyBaseLogger & typeof log
}

describe('[sweepExpiredEmailAuthTokens]', () => {
  beforeEach(() => {
    purgeExpiredEmailAuthTokensMock.mockReset().mockResolvedValue(0)
  })

  it('Given long-expired tokens, should delete them and report the count', async () => {
    purgeExpiredEmailAuthTokensMock.mockResolvedValue(4)
    const log = buildLog()

    await sweepExpiredEmailAuthTokens(log)

    expect(log.info).toHaveBeenCalledWith(
      { event: 'email-auth.sweep.completed', deletedCount: 4 },
      expect.any(String),
    )
  })

  it('Given the purge fails, should log and resolve rather than take the process down', async () => {
    purgeExpiredEmailAuthTokensMock.mockRejectedValue(new Error('db down'))
    const log = buildLog()

    await expect(sweepExpiredEmailAuthTokens(log)).resolves.toBeUndefined()

    expect(log.error).toHaveBeenCalledWith(
      expect.objectContaining({ event: 'email-auth.sweep.failed' }),
      expect.any(String),
    )
  })
})
