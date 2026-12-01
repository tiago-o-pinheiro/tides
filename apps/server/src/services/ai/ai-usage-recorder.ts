import { AiUsageDayRepository } from '../../modules/admin/repositories/ai-usage-day.repository'
import type { AiCompletionUsage } from './providers/types'

export type AiUsageCall = {
  surface: string
  provider: string
  model: string
}

export type AiUsageOutcome =
  | { kind: 'completed'; usage: AiCompletionUsage | null; audioSeconds?: number }
  | { kind: 'failed' }

const aiUsageDayRepository = new AiUsageDayRepository()

const countedTokens = (value: number | null | undefined): number =>
  typeof value === 'number' && Number.isFinite(value) && value > 0 ? Math.floor(value) : 0

export const recordAiUsage = (
  call: AiUsageCall,
  outcome: AiUsageOutcome,
  now: Date = new Date(),
): void => {
  const completed = outcome.kind === 'completed'
  const usage = outcome.kind === 'completed' ? outcome.usage : null
  const audioSeconds = outcome.kind === 'completed' ? countedTokens(outcome.audioSeconds) : 0
  void Promise.resolve()
    .then(() =>
      aiUsageDayRepository.increment({
        dayKey: now.toISOString().slice(0, 10),
        surface: call.surface,
        provider: call.provider,
        model: call.model,
        calls: completed ? 1 : 0,
        failures: completed ? 0 : 1,
        promptTokens: countedTokens(usage?.promptTokens),
        completionTokens: countedTokens(usage?.completionTokens),
        ...(audioSeconds > 0 ? { audioSeconds } : {}),
      }),
    )
    .catch(() => {})
}
