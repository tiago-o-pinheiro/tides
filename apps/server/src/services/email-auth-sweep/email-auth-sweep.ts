import type { FastifyBaseLogger } from 'fastify'
import { purgeExpiredEmailAuthTokens } from '../../modules/auth/lib/email-auth-token'

const SWEEP_INTERVAL_MS = 60 * 60 * 1000

export const sweepExpiredEmailAuthTokens = async (
  log: FastifyBaseLogger,
): Promise<void> => {
  try {
    const deletedCount = await purgeExpiredEmailAuthTokens()
    log.info(
      { event: 'email-auth.sweep.completed', deletedCount },
      'Email auth token sweep completed',
    )
  } catch (error) {
    log.error(
      { event: 'email-auth.sweep.failed', err: error },
      'Email auth token sweep failed',
    )
  }
}

export const startEmailAuthSweep = (log: FastifyBaseLogger): NodeJS.Timeout => {
  void sweepExpiredEmailAuthTokens(log)
  const interval = setInterval(() => {
    void sweepExpiredEmailAuthTokens(log)
  }, SWEEP_INTERVAL_MS)
  interval.unref()
  return interval
}
