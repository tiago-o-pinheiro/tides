import type { FastifyBaseLogger } from 'fastify'

const MAX_CONCURRENCY = 5
const MAX_PENDING = 100
const DEPTH_LOG_STEP = 25

let running = 0
const pending: Array<() => Promise<void>> = []

const drain = (): void => {
  while (running < MAX_CONCURRENCY && pending.length > 0) {
    const job = pending.shift() as () => Promise<void>
    running += 1
    void job()
      .catch(() => undefined)
      .finally(() => {
        running -= 1
        drain()
      })
  }
}

export const enqueue = (
  job: () => Promise<void>,
  log?: FastifyBaseLogger | undefined,
): boolean => {
  if (pending.length >= MAX_PENDING) return false

  const depthBefore = pending.length
  pending.push(job)
  if (
    Math.floor(pending.length / DEPTH_LOG_STEP) > Math.floor(depthBefore / DEPTH_LOG_STEP)
  ) {
    log?.warn(
      { event: 'dispatch.queue.depth', depth: pending.length, running },
      'dispatch queue depth crossed threshold',
    )
  }
  drain()
  return true
}

export const dispatchQueueDepth = (): number => pending.length

export const dispatchQueueRunning = (): number => running

export const resetDispatchQueue = (): void => {
  pending.length = 0
  running = 0
}
