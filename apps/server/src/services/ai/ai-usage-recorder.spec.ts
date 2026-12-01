import { beforeEach, describe, expect, it, vi } from 'vitest'

const increment = vi.hoisted(() => vi.fn())

vi.mock('../../modules/admin/repositories/ai-usage-day.repository', () => ({
  AiUsageDayRepository: class {
    increment = increment
  },
}))

const { recordAiUsage } = await import('./ai-usage-recorder')

const call = { surface: 'insight-daily', provider: 'openai', model: 'gpt-4.1-mini' }
const lateEvening = new Date('2026-10-19T23:59:30.000Z')
const settle = () => new Promise((resolve) => setImmediate(resolve))

describe('[recordAiUsage]', () => {
  beforeEach(() => {
    increment.mockReset().mockResolvedValue(1)
  })

  it('Given a completed call with usage, should count one call and add its tokens on the UTC day', async () => {
    recordAiUsage(
      call,
      { kind: 'completed', usage: { promptTokens: 812, completionTokens: 140, totalTokens: 952 } },
      lateEvening,
    )
    await settle()

    expect(increment).toHaveBeenCalledWith({
      dayKey: '2026-10-19',
      ...call,
      calls: 1,
      failures: 0,
      promptTokens: 812,
      completionTokens: 140,
    })
  })

  it('Given a completed call with audio seconds, should add them to the day', async () => {
    recordAiUsage(call, { kind: 'completed', usage: null, audioSeconds: 42 }, lateEvening)
    await settle()

    expect(increment).toHaveBeenCalledWith(expect.objectContaining({ calls: 1, audioSeconds: 42 }))
  })

  it('Given a completed call without usage, should count the call and add no tokens', async () => {
    recordAiUsage(call, { kind: 'completed', usage: null }, lateEvening)
    await settle()

    expect(increment).toHaveBeenCalledWith(
      expect.objectContaining({ calls: 1, failures: 0, promptTokens: 0, completionTokens: 0 }),
    )
  })

  it('Given usage with missing or nonsensical token counts, should add zero for those', async () => {
    recordAiUsage(
      call,
      { kind: 'completed', usage: { promptTokens: null, completionTokens: -4, totalTokens: null } },
      lateEvening,
    )
    await settle()

    expect(increment).toHaveBeenCalledWith(
      expect.objectContaining({ promptTokens: 0, completionTokens: 0 }),
    )
  })

  it('Given a failed call, should count one failure and no call', async () => {
    recordAiUsage(call, { kind: 'failed' }, lateEvening)
    await settle()

    expect(increment).toHaveBeenCalledWith(
      expect.objectContaining({ calls: 0, failures: 1, promptTokens: 0, completionTokens: 0 }),
    )
  })

  it('Given the counter write never settles, should return before it does', () => {
    increment.mockReturnValue(new Promise(() => {}))

    expect(recordAiUsage(call, { kind: 'failed' }, lateEvening)).toBeUndefined()
  })

  it('Given the counter write throws or rejects, should swallow both', async () => {
    increment.mockImplementationOnce(() => {
      throw new Error('sync failure')
    })
    expect(() => recordAiUsage(call, { kind: 'failed' })).not.toThrow()

    increment.mockRejectedValueOnce(new Error('db down'))
    expect(() => recordAiUsage(call, { kind: 'failed' })).not.toThrow()

    await settle()
  })
})
