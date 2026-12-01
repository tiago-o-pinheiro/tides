import { monitorEventLoopDelay } from 'node:perf_hooks'
import type { FastifyBaseLogger } from 'fastify'

const SAMPLE_INTERVAL_MS = 10_000
const LAG_WARN_THRESHOLD_MS = 200
const NS_PER_MS = 1_000_000

export type LagHistogram = {
  percentile: (percentile: number) => number
  max: number
  reset: () => void
}

export const sampleEventLoopLag = (histogram: LagHistogram, log: FastifyBaseLogger): void => {
  const p95Ms = histogram.percentile(95) / NS_PER_MS
  const maxMs = histogram.max / NS_PER_MS
  histogram.reset()
  if (p95Ms <= LAG_WARN_THRESHOLD_MS) return
  log.warn(
    {
      event: 'eventloop.lag.high',
      p95Ms: Math.round(p95Ms),
      maxMs: Math.round(maxMs),
      thresholdMs: LAG_WARN_THRESHOLD_MS,
    },
    'Event loop lag above threshold',
  )
}

export const startEventLoopLagSampler = (log: FastifyBaseLogger): NodeJS.Timeout => {
  const histogram = monitorEventLoopDelay({ resolution: 20 })
  histogram.enable()
  const interval = setInterval(() => {
    sampleEventLoopLag(histogram, log)
  }, SAMPLE_INTERVAL_MS)
  interval.unref()
  return interval
}
