import type { FastifyBaseLogger } from 'fastify'
import { getInsight, type GetInsightInput } from '../../../services/ai/get-insight'
import { RateLimitedError } from '../../../services/ai/errors'
import type { AiInsightResult } from '../../../services/ai/parse-ai-json'

const INSIGHT_MAX_ATTEMPTS = 3
const INSIGHT_BACKOFF_BASE_MS = 750
const INSIGHT_BACKOFF_FACTOR = 4

const delay = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms))

export const backoffDelayMs = (attempt: number): number =>
  Math.random() * INSIGHT_BACKOFF_BASE_MS * INSIGHT_BACKOFF_FACTOR ** (attempt - 1)

export const getAiResultWithRetry = async <TResult>(
  label: string,
  attemptCall: () => Promise<TResult | null>,
  log?: FastifyBaseLogger | undefined,
): Promise<TResult | null> => {
  for (let attempt = 1; attempt <= INSIGHT_MAX_ATTEMPTS; attempt++) {
    try {
      const result = await attemptCall()
      if (result) return result
    } catch (err) {
      if (err instanceof RateLimitedError) {
        log?.warn(
          { event: 'ai.rate_limited' },
          `[ai:dispatch] ${label} rate limited; skipping retries, falling back to canned`,
        )
        return null
      }
      throw err
    }
    if (attempt < INSIGHT_MAX_ATTEMPTS) {
      log?.warn(
        `[ai:dispatch] ${label} attempt ${attempt}/${INSIGHT_MAX_ATTEMPTS} returned null; retrying`,
      )
      await delay(backoffDelayMs(attempt))
    }
  }
  return null
}

export const getInsightWithRetry = (
  input: GetInsightInput,
  log?: FastifyBaseLogger | undefined,
): Promise<AiInsightResult | null> =>
  getAiResultWithRetry(input.cadence, () => getInsight(input, log), log)
