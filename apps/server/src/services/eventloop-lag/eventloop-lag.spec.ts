import { describe, it, expect, vi } from 'vitest'
import type { FastifyBaseLogger } from 'fastify'
import { sampleEventLoopLag, type LagHistogram } from './eventloop-lag'

const NS_PER_MS = 1_000_000

const buildLog = (): FastifyBaseLogger => ({ warn: vi.fn() }) as unknown as FastifyBaseLogger

const buildHistogram = (p95Ms: number, maxMs: number): LagHistogram => ({
  percentile: vi.fn(() => p95Ms * NS_PER_MS),
  max: maxMs * NS_PER_MS,
  reset: vi.fn(),
})

describe('[sampleEventLoopLag]', () => {
  it('Given p95 lag above 200ms, should log eventloop.lag.high at warn', () => {
    const histogram = buildHistogram(350, 900)
    const log = buildLog()

    sampleEventLoopLag(histogram, log)

    expect(log.warn).toHaveBeenCalledWith(
      { event: 'eventloop.lag.high', p95Ms: 350, maxMs: 900, thresholdMs: 200 },
      'Event loop lag above threshold',
    )
    expect(histogram.reset).toHaveBeenCalledTimes(1)
  })

  it('Given p95 lag at or below 200ms, should stay silent but still reset the window', () => {
    const histogram = buildHistogram(200, 400)
    const log = buildLog()

    sampleEventLoopLag(histogram, log)

    expect(log.warn).not.toHaveBeenCalled()
    expect(histogram.reset).toHaveBeenCalledTimes(1)
  })
})
