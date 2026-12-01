import type { FastifyBaseLogger } from 'fastify'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const snapshotServerActivity = vi.hoisted(() => vi.fn())

vi.mock('../../modules/admin/repositories/metric-day.repository', () => ({
  MetricDayRepository: class {
    snapshotServerActivity = snapshotServerActivity
  },
}))

const { snapshotMetricDay, startMetricsSnapshot } = await import('./metrics-snapshot')

const buildLog = (): FastifyBaseLogger =>
  ({ info: vi.fn(), error: vi.fn() }) as unknown as FastifyBaseLogger

describe('[snapshotMetricDay]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-10-19T23:30:00.000Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it("Given a snapshot, should upsert today's UTC row and log the rolling counts", async () => {
    snapshotServerActivity.mockResolvedValue({ serverDau: 3, serverWau: 7, serverMau: 12 })
    const log = buildLog()

    await snapshotMetricDay(log)

    expect(snapshotServerActivity).toHaveBeenCalledWith(new Date('2026-10-19T23:30:00.000Z'))
    expect(log.info).toHaveBeenCalledWith(
      {
        event: 'metrics.snapshot.completed',
        day: '2026-10-19',
        serverDau: 3,
        serverWau: 7,
        serverMau: 12,
      },
      'Metrics snapshot completed',
    )
  })

  it('Given a repository failure, should log metrics.snapshot.failed and not throw', async () => {
    const failure = new Error('db down')
    snapshotServerActivity.mockRejectedValue(failure)
    const log = buildLog()

    await expect(snapshotMetricDay(log)).resolves.toBeUndefined()

    expect(log.error).toHaveBeenCalledWith(
      { event: 'metrics.snapshot.failed', err: failure },
      'Metrics snapshot failed',
    )
  })
})

describe('[startMetricsSnapshot]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given startup, should snapshot immediately and again every hour', async () => {
    snapshotServerActivity.mockResolvedValue({ serverDau: 0, serverWau: 0, serverMau: 0 })

    const interval = startMetricsSnapshot(buildLog())
    expect(snapshotServerActivity).toHaveBeenCalledTimes(1)

    await vi.advanceTimersByTimeAsync(60 * 60 * 1000)
    expect(snapshotServerActivity).toHaveBeenCalledTimes(2)

    clearInterval(interval)
  })
})
