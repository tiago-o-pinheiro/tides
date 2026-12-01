import type { FastifyBaseLogger } from 'fastify'
import { SessionRepository } from '../../modules/auth/repositories/session.repository'

const SWEEP_INTERVAL_MS = 24 * 60 * 60 * 1000
const RETENTION_MS = 30 * 24 * 60 * 60 * 1000

export const sweepStaleSessions = async (log: FastifyBaseLogger): Promise<void> => {
  const cutoff = new Date(Date.now() - RETENTION_MS)
  try {
    const { count } = await new SessionRepository().deleteMany({
      where: {
        OR: [{ expiresAt: { lt: cutoff } }, { revokedAt: { lt: cutoff } }],
      },
    })
    log.info(
      { event: 'session.sweep.completed', deletedCount: count, cutoff: cutoff.toISOString() },
      'Session sweep completed',
    )
  } catch (error) {
    log.error({ event: 'session.sweep.failed', err: error }, 'Session sweep failed')
  }
}

export const startSessionSweep = (log: FastifyBaseLogger): NodeJS.Timeout => {
  void sweepStaleSessions(log)
  const interval = setInterval(() => {
    void sweepStaleSessions(log)
  }, SWEEP_INTERVAL_MS)
  interval.unref()
  return interval
}
