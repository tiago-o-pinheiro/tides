import type { FastifyBaseLogger } from 'fastify'
import { VoiceGlobalDayRepository } from '../../modules/voice/repositories/voice-global-day.repository'
import { VoiceLeaseRepository } from '../../modules/voice/repositories/voice-lease.repository'
import { VoiceUsageDayRepository } from '../../modules/voice/repositories/voice-usage-day.repository'

export const VOICE_USAGE_SWEEP_INTERVAL_MS = 6 * 60 * 60 * 1000

export const sweepVoiceUsage = async (log: FastifyBaseLogger): Promise<void> => {
  try {
    const deletedCount =
      (await new VoiceUsageDayRepository().purgeStale()) +
      (await new VoiceGlobalDayRepository().purgeStale()) +
      (await new VoiceLeaseRepository().purgeStale())
    log.info({ event: 'voice.usage.sweep.completed', deletedCount }, 'Voice usage sweep completed')
  } catch (error) {
    log.error({ event: 'voice.usage.sweep.failed', err: error }, 'Voice usage sweep failed')
  }
}

export const startVoiceUsageSweep = (log: FastifyBaseLogger): NodeJS.Timeout => {
  void sweepVoiceUsage(log)
  const interval = setInterval(() => {
    void sweepVoiceUsage(log)
  }, VOICE_USAGE_SWEEP_INTERVAL_MS)
  interval.unref()
  return interval
}
