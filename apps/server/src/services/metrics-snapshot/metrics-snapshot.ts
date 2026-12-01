import type { FastifyBaseLogger } from 'fastify'
import { MetricDayRepository } from '../../modules/admin/repositories/metric-day.repository'

const SNAPSHOT_INTERVAL_MS = 60 * 60 * 1000

export const snapshotMetricDay = async (log: FastifyBaseLogger): Promise<void> => {
  const now = new Date()
  try {
    const counts = await new MetricDayRepository().snapshotServerActivity(now)
    log.info(
      { event: 'metrics.snapshot.completed', day: now.toISOString().slice(0, 10), ...counts },
      'Metrics snapshot completed',
    )
  } catch (error) {
    log.error({ event: 'metrics.snapshot.failed', err: error }, 'Metrics snapshot failed')
  }
}

export const startMetricsSnapshot = (log: FastifyBaseLogger): NodeJS.Timeout => {
  void snapshotMetricDay(log)
  const interval = setInterval(() => {
    void snapshotMetricDay(log)
  }, SNAPSHOT_INTERVAL_MS)
  interval.unref()
  return interval
}
