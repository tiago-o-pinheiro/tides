import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { FastifyBaseLogger } from 'fastify'

const mocks = vi.hoisted(() => ({ purgeUsage: vi.fn(), purgeGlobal: vi.fn(), purgeLeases: vi.fn() }))

vi.mock('../../modules/voice/repositories/voice-usage-day.repository', () => ({
  VoiceUsageDayRepository: class {
    purgeStale = mocks.purgeUsage
  },
}))
vi.mock('../../modules/voice/repositories/voice-global-day.repository', () => ({
  VoiceGlobalDayRepository: class {
    purgeStale = mocks.purgeGlobal
  },
}))
vi.mock('../../modules/voice/repositories/voice-lease.repository', () => ({
  VoiceLeaseRepository: class {
    purgeStale = mocks.purgeLeases
  },
}))

import { startVoiceUsageSweep, sweepVoiceUsage, VOICE_USAGE_SWEEP_INTERVAL_MS } from './voice-usage-sweep'

const buildLog = (): FastifyBaseLogger => ({ info: vi.fn(), error: vi.fn() }) as unknown as FastifyBaseLogger

describe('[voice usage sweep]', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    mocks.purgeUsage.mockReset().mockResolvedValue(4)
    mocks.purgeGlobal.mockReset().mockResolvedValue(1)
    mocks.purgeLeases.mockReset().mockResolvedValue(2)
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given a sweep, should purge the personal rows, the global rows and the leases with the database clock', async () => {
    const log = buildLog()
    await sweepVoiceUsage(log)

    expect(mocks.purgeUsage).toHaveBeenCalledWith()
    expect(mocks.purgeGlobal).toHaveBeenCalledWith()
    expect(mocks.purgeLeases).toHaveBeenCalledWith()
    expect(log.info).toHaveBeenCalledWith(
      { event: 'voice.usage.sweep.completed', deletedCount: 7 },
      'Voice usage sweep completed',
    )
  })

  it('Given a database failure, should log it and not throw', async () => {
    mocks.purgeUsage.mockRejectedValue(new Error('down'))
    const log = buildLog()

    await expect(sweepVoiceUsage(log)).resolves.toBeUndefined()
    expect(log.error).toHaveBeenCalled()
  })

  it('Given the server running, should sweep at boot and then every six hours', async () => {
    const interval = startVoiceUsageSweep(buildLog())
    await vi.advanceTimersByTimeAsync(0)
    expect(mocks.purgeUsage).toHaveBeenCalledTimes(1)

    await vi.advanceTimersByTimeAsync(VOICE_USAGE_SWEEP_INTERVAL_MS * 2)
    expect(mocks.purgeUsage).toHaveBeenCalledTimes(3)
    clearInterval(interval)
  })

  it('Given the interval, should never let a day outlive its end by more than six hours', () => {
    expect(VOICE_USAGE_SWEEP_INTERVAL_MS).toBeLessThanOrEqual(6 * 60 * 60 * 1000)
  })
})
