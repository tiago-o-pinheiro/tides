import type { FastifyBaseLogger } from 'fastify'
import { StatusCodes } from 'http-status-codes'
import { VOICE_LIMITS, type VoiceLocale } from '@tides/models'
import { DomainError } from '../../../core/errors/domain-error'
import { recordAiUsage } from '../../../services/ai/ai-usage-recorder'
import { aiSettings } from '../../../services/ai/config'
import { SETTLEMENT_RETRY_DELAYS_MS } from '../../../services/voice/lease'
import { trackVoiceSettlement, voiceAdmissionsClosed } from '../../../services/voice/pending-settlements'
import { transcriptionIdempotencyCache } from '../../../services/voice/idempotency-cache'
import { analyzeAudioTrack, longestDerivedSeconds } from '../../../services/voice/read-mp4-duration'
import { transcribeWithOpenAi } from '../../../services/voice/openai-transcription-client'
import { voiceConfig, voiceTranscribeReaches } from '../../../services/voice/voice-config'
import { UserRepository } from '../../auth/repositories/user.repository'
import { VoiceGlobalDayRepository } from '../repositories/voice-global-day.repository'
import { VoiceLeaseRepository } from '../repositories/voice-lease.repository'
import { VoiceLedgerRepository, type AdmissionResult } from '../repositories/voice-ledger.repository'
import { VoiceUsageDayRepository } from '../repositories/voice-usage-day.repository'

export const VOICE_USAGE_SURFACE = 'voice-transcribe'

const LANGUAGE_HINTS: Record<VoiceLocale, string> = { en: 'en', es: 'es', 'pt-BR': 'pt' }

export type TranscribeVoiceInput = {
  audio: Buffer
  contentType: string
  durationMs: number
  locale: VoiceLocale
  idempotencyKey: string | null
}

const LOCK_WAIT_CODES = ['P2028', 'P2024']

export const isLockOrPoolWait = (error: unknown): boolean => {
  if (typeof error !== 'object' || error === null) return false
  const { code, meta, message } = error as { code?: unknown; meta?: { code?: unknown }; message?: unknown }
  return (
    (typeof code === 'string' && LOCK_WAIT_CODES.includes(code)) ||
    meta?.code === '55P03' ||
    (typeof message === 'string' && /55P03|lock_not_available|lock timeout/i.test(message))
  )
}

const refuse = (code: string, message: string, statusCode: number): DomainError =>
  new DomainError({ code, message, statusCode })

export class TranscribeVoiceUseCase {
  private readonly userRepository = new UserRepository()
  private readonly voiceUsageDayRepository = new VoiceUsageDayRepository()
  private readonly voiceGlobalDayRepository = new VoiceGlobalDayRepository()
  private readonly ledger = new VoiceLedgerRepository()
  private readonly voiceLeaseRepository = new VoiceLeaseRepository()

  execute = async (
    userId: string,
    input: TranscribeVoiceInput,
    now: Date = new Date(),
    log?: FastifyBaseLogger,
  ): Promise<string> => {
    const user = await this.lookUpUser(userId)
    if (!user || !voiceTranscribeReaches(voiceConfig.mode(), user.email)) {
      throw refuse('VOICE_OFF', 'Speaking is not available yet.', StatusCodes.FORBIDDEN)
    }
    if (!user.aiReflectionsEnabled) {
      throw refuse('VOICE_AI_OFF', 'AI reflections are switched off.', StatusCodes.FORBIDDEN)
    }

    const seconds = this.assertWithinLimits(input)
    const run = (): Promise<string> => {
      if (voiceAdmissionsClosed()) return Promise.reject(this.busy())
      return this.trackLifecycle(this.transcribeWithinCap(userId, input, seconds, now, log))
    }
    if (input.idempotencyKey === null) return run()
    return transcriptionIdempotencyCache.findOrRun(userId, input.idempotencyKey, run)
  }

  private lookUpUser = async (userId: string) => {
    try {
      return await this.userRepository.getUnique({
        where: { id: userId },
        select: { email: true, aiReflectionsEnabled: true },
      })
    } catch (error) {
      if (isLockOrPoolWait(error)) throw this.busy()
      throw error
    }
  }

  private trackLifecycle = (lifecycle: Promise<string>): Promise<string> => {
    trackVoiceSettlement(lifecycle.then(() => undefined, () => undefined))
    return lifecycle
  }

  private assertWithinLimits = (input: TranscribeVoiceInput): number => {
    if (input.audio.length === 0) {
      throw refuse('VOICE_EMPTY', 'There is no audio to write out.', StatusCodes.BAD_REQUEST)
    }
    if (input.audio.length > VOICE_LIMITS.maxBytes) {
      throw refuse('VOICE_TOO_LARGE', 'This recording is too large.', StatusCodes.REQUEST_TOO_LONG)
    }
    const analysis = analyzeAudioTrack(input.audio)
    if (!analysis.ok) {
      throw refuse('VOICE_BAD_AUDIO', 'This recording could not be read.', StatusCodes.UNPROCESSABLE_ENTITY)
    }
    const longest = Math.max(input.durationMs / 1000, longestDerivedSeconds(analysis))
    if (longest > VOICE_LIMITS.maxSeconds + VOICE_LIMITS.toleranceSeconds) {
      throw refuse('VOICE_TOO_LONG', 'This recording is too long.', StatusCodes.UNPROCESSABLE_ENTITY)
    }
    const seconds = Math.ceil(longest)
    return seconds
  }

  private transcribeWithinCap = async (
    userId: string,
    input: TranscribeVoiceInput,
    seconds: number,
    now: Date,
    log: FastifyBaseLogger | undefined,
  ): Promise<string> => {
    if (!aiSettings().moderationApiKey) throw this.providerFailed()
    void this.voiceUsageDayRepository.purgeStale().catch(() => {})
    void this.voiceGlobalDayRepository.purgeStale().catch(() => {})
    void this.voiceLeaseRepository.purgeStale().catch(() => {})

    const admission = await this.admit(userId, seconds)
    if (admission.outcome === 'person-busy' || admission.outcome === 'server-busy') throw this.busy()
    if (admission.outcome !== 'admitted' || admission.leaseId === null) throw this.dailyLimit()

    let settlement = 0
    try {
      const outcome = await transcribeWithOpenAi({
        audio: input.audio,
        contentType: input.contentType,
        language: LANGUAGE_HINTS[input.locale],
      })
      const call = { surface: VOICE_USAGE_SURFACE, provider: 'openai', model: voiceConfig.model() }
      if (outcome.kind === 'rejected') {
        recordAiUsage(call, { kind: 'failed' }, now)
        settlement = -seconds
        throw this.providerFailed()
      }
      if (outcome.kind === 'ambiguous') {
        recordAiUsage(call, { kind: 'failed' }, now)
        throw this.providerFailed()
      }
      const reported = outcome.reportedSeconds === null ? 0 : Math.ceil(outcome.reportedSeconds)
      const billedSeconds = Math.max(seconds, reported)
      settlement = billedSeconds - seconds
      recordAiUsage(
        { ...call, model: outcome.model },
        { kind: 'completed', usage: null, audioSeconds: billedSeconds },
        now,
      )
      return outcome.text
    } finally {
      trackVoiceSettlement(this.settleWithRetry(admission.leaseId, userId, settlement, log))
    }
  }

  private admit = async (userId: string, seconds: number): Promise<AdmissionResult> => {
    try {
      return await this.ledger.admit(
        userId,
        seconds,
        VOICE_LIMITS.dailySeconds,
        voiceConfig.dailyGlobalSeconds(),
        voiceConfig.maxConcurrent(),
      )
    } catch (error) {
      if (isLockOrPoolWait(error)) throw this.busy()
      throw error
    }
  }

  private settleWithRetry = async (
    leaseId: string,
    userId: string,
    deltaSeconds: number,
    log: FastifyBaseLogger | undefined,
  ): Promise<void> => {
    let lastError: unknown = null
    for (let attempt = 0; attempt <= SETTLEMENT_RETRY_DELAYS_MS.length; attempt += 1) {
      try {
        const result = await this.ledger.settle(leaseId, userId, deltaSeconds)
        if (result.globalMissing) {
          log?.warn({ event: 'voice.accounting.global-row-missing', leaseId }, 'The global usage row was gone when a lease settled')
        }
        return
      } catch (error) {
        lastError = error
        const delay = SETTLEMENT_RETRY_DELAYS_MS[attempt]
        if (delay !== undefined) await new Promise((resolve) => setTimeout(resolve, delay))
      }
    }
    log?.warn(
      { event: 'voice.accounting.failed', leaseId, errorClass: lastError instanceof Error ? lastError.name : 'unknown' },
      'Voice usage could not be settled; the lease expires on its own and its reservation stays charged',
    )
  }

  private busy = (): DomainError =>
    refuse('VOICE_BUSY', 'Another recording is still being written out.', StatusCodes.CONFLICT)

  private dailyLimit = (): DomainError =>
    refuse('VOICE_DAILY_CAP', 'The daily speaking limit has been reached.', StatusCodes.TOO_MANY_REQUESTS)

  private providerFailed = (): DomainError =>
    refuse('VOICE_PROVIDER_FAILED', 'The words could not be written out.', StatusCodes.BAD_GATEWAY)
}
