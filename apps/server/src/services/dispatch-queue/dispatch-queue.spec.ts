import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  dispatchQueueDepth,
  dispatchQueueRunning,
  enqueue,
  resetDispatchQueue,
} from './dispatch-queue'

type Deferred = { promise: Promise<void>; resolve: () => void }

const deferred = (): Deferred => {
  let resolve!: () => void
  const promise = new Promise<void>((r) => {
    resolve = r
  })
  return { promise, resolve }
}

const flushMicrotasks = (): Promise<void> => new Promise((resolve) => setImmediate(resolve))

describe('[dispatch-queue]', () => {
  beforeEach(() => {
    resetDispatchQueue()
  })

  it('Given more jobs than the concurrency limit, should never run more than 5 at once', async () => {
    const gates: Deferred[] = []
    let concurrent = 0
    let maxConcurrent = 0

    for (let i = 0; i < 12; i++) {
      const gate = deferred()
      gates.push(gate)
      enqueue(async () => {
        concurrent += 1
        maxConcurrent = Math.max(maxConcurrent, concurrent)
        await gate.promise
        concurrent -= 1
      })
    }

    await flushMicrotasks()
    expect(dispatchQueueRunning()).toBe(5)
    expect(dispatchQueueDepth()).toBe(7)

    for (const gate of gates) gate.resolve()
    await flushMicrotasks()

    expect(maxConcurrent).toBe(5)
    expect(dispatchQueueRunning()).toBe(0)
    expect(dispatchQueueDepth()).toBe(0)
  })

  it('Given the pending cap is reached, should return false and not run the dropped job', async () => {
    const gate = deferred()
    const accepted: boolean[] = []
    for (let i = 0; i < 105; i++) {
      accepted.push(enqueue(() => gate.promise))
    }
    expect(accepted.every(Boolean)).toBe(true)
    expect(dispatchQueueDepth()).toBe(100)

    const droppedJob = vi.fn(async () => undefined)
    expect(enqueue(droppedJob)).toBe(false)

    gate.resolve()
    await flushMicrotasks()

    expect(droppedJob).not.toHaveBeenCalled()
    expect(dispatchQueueDepth()).toBe(0)
    expect(dispatchQueueRunning()).toBe(0)
  })

  it('Given a job that rejects, should keep draining the remaining jobs', async () => {
    const ran: number[] = []
    enqueue(async () => {
      throw new Error('boom')
    })
    for (let i = 0; i < 8; i++) {
      enqueue(async () => {
        ran.push(i)
      })
    }

    await flushMicrotasks()
    expect(ran).toHaveLength(8)
    expect(dispatchQueueRunning()).toBe(0)
    expect(dispatchQueueDepth()).toBe(0)
  })

  it('Given the pending depth crosses a multiple of 25, should log once per threshold crossing', async () => {
    const warn = vi.fn()
    const log = { warn } as unknown as Parameters<typeof enqueue>[1]

    const gate = deferred()
    for (let i = 0; i < 60; i++) {
      enqueue(() => gate.promise, log)
    }

    const depthLogs = warn.mock.calls.filter(
      (call) => (call[0] as { event?: string }).event === 'dispatch.queue.depth',
    )
    expect(depthLogs).toHaveLength(2)
    expect(depthLogs.map((call) => (call[0] as { depth: number }).depth)).toEqual([25, 50])

    gate.resolve()
    await flushMicrotasks()
  })
})
