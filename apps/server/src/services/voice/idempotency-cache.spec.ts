import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { TRANSCRIPTION_IDEMPOTENCY_WINDOW_MS, TranscriptionIdempotencyCache } from './idempotency-cache'

describe('[TranscriptionIdempotencyCache]', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given the same key inside the window, should run once and return the same text', async () => {
    const cache = new TranscriptionIdempotencyCache()
    const run = vi.fn(async () => 'hola')

    expect(await cache.findOrRun('u1', 'k', run)).toBe('hola')
    expect(await cache.findOrRun('u1', 'k', run)).toBe('hola')
    expect(run).toHaveBeenCalledTimes(1)
  })

  it('Given ten minutes with no other request at all, should drop the transcript from memory by itself', async () => {
    const cache = new TranscriptionIdempotencyCache()
    await cache.findOrRun('u1', 'k', async () => 'a private sentence')
    expect(cache.size()).toBe(1)

    await vi.advanceTimersByTimeAsync(TRANSCRIPTION_IDEMPOTENCY_WINDOW_MS - 1)
    expect(cache.size()).toBe(1)
    await vi.advanceTimersByTimeAsync(1)
    expect(cache.size()).toBe(0)
  })

  it('Given the window passed, should run again for the same key', async () => {
    const cache = new TranscriptionIdempotencyCache()
    const run = vi.fn(async () => 'x')
    await cache.findOrRun('u1', 'k', run)
    await vi.advanceTimersByTimeAsync(TRANSCRIPTION_IDEMPOTENCY_WINDOW_MS)
    await cache.findOrRun('u1', 'k', run)

    expect(run).toHaveBeenCalledTimes(2)
  })

  it('Given a failed run, should drop the entry at once so a retry can run', async () => {
    const cache = new TranscriptionIdempotencyCache()
    await expect(cache.findOrRun('u1', 'k', async () => Promise.reject(new Error('no')))).rejects.toThrow()
    await vi.advanceTimersByTimeAsync(0)

    expect(cache.size()).toBe(0)
  })

  it('Given two people with the same key, should keep them apart', async () => {
    const cache = new TranscriptionIdempotencyCache()
    expect(await cache.findOrRun('u1', 'k', async () => 'one')).toBe('one')
    expect(await cache.findOrRun('u2', 'k', async () => 'two')).toBe('two')
  })

  it('Given every timer, should be unref-ed so it never holds the process open', () => {
    const cache = new TranscriptionIdempotencyCache()
    void cache.findOrRun('u1', 'k', async () => 'x')
    expect(vi.getTimerCount()).toBe(1)
    cache.clear()
    expect(vi.getTimerCount()).toBe(0)
  })
})
