import { afterEach, describe, it, expect, vi } from 'vitest'
import { RateLimitedError } from '../../../services/ai/errors'
import { backoffDelayMs, getAiResultWithRetry } from './_ai-retry'

describe('[getAiResultWithRetry]', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('Given a call that succeeds first try, should return the result without delay', async () => {
    const call = vi.fn().mockResolvedValue({ title: 't', body: 'b' })

    const result = await getAiResultWithRetry('daily', call)

    expect(result).toEqual({ title: 't', body: 'b' })
    expect(call).toHaveBeenCalledTimes(1)
  })

  it('Given persistent nulls, should retry with exponential full-jitter delays and give up after 3 attempts', async () => {
    vi.useFakeTimers()
    vi.spyOn(Math, 'random').mockReturnValue(0.5)
    const call = vi.fn().mockResolvedValue(null)

    const promise = getAiResultWithRetry('daily', call)

    await vi.advanceTimersByTimeAsync(374)
    expect(call).toHaveBeenCalledTimes(1)
    await vi.advanceTimersByTimeAsync(1)
    expect(call).toHaveBeenCalledTimes(2)

    await vi.advanceTimersByTimeAsync(1499)
    expect(call).toHaveBeenCalledTimes(2)
    await vi.advanceTimersByTimeAsync(1)
    expect(call).toHaveBeenCalledTimes(3)

    expect(await promise).toBeNull()
  })

  it('Given a rate-limited call, should stop retrying immediately and return null for the canned fallback', async () => {
    vi.useFakeTimers()
    const call = vi.fn().mockRejectedValue(new RateLimitedError())

    const result = await getAiResultWithRetry('mindset', call)

    expect(result).toBeNull()
    expect(call).toHaveBeenCalledTimes(1)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('Given a non-rate-limit throw, should propagate it', async () => {
    const call = vi.fn().mockRejectedValue(new Error('unexpected'))

    await expect(getAiResultWithRetry('daily', call)).rejects.toThrow('unexpected')
  })

  it('Given the jitter formula, should stay within the 0.75s / 3s / 12s ceilings', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.999)
    expect(backoffDelayMs(1)).toBeLessThan(750)
    expect(backoffDelayMs(2)).toBeLessThan(3000)
    expect(backoffDelayMs(3)).toBeLessThan(12000)

    vi.spyOn(Math, 'random').mockReturnValue(0)
    expect(backoffDelayMs(1)).toBe(0)
    expect(backoffDelayMs(3)).toBe(0)
  })
})
