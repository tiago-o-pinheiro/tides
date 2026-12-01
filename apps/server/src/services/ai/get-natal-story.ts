import type { FastifyBaseLogger } from 'fastify'
import type { SupportedLocale } from '@tides/translations'
import { callAi, isAiConfigured, type CallAiOptions } from './ai-client'
import { aiSettings } from './config'
import { RateLimitedError } from './errors'
import type { AiInsightResult } from './parse-ai-json'
import {
  buildNatalStoryPrompt,
  buildNatalStorySystemMessage,
  type NatalStorySummary,
} from './build-natal-prompt'
import { validateNatalOutput } from './validate-natal-output'

export type GetNatalStoryInput = {
  summary: NatalStorySummary
  locale: SupportedLocale
}

const MAX_ATTEMPTS = 3

const strictCorrection = (violations: string[]): string =>
  `\n\nSTRICT CORRECTION — your previous draft named a placement this reader's chart does NOT contain (${violations.join('; ')}). Rewrite using ONLY the placements listed above. Invent no sign, planet, house, or angle.`

/**
 * Renders a validated one-time natal story from a pre-ranked chart summary.
 *
 * Mirrors `getHoroscope`, with one deliberate difference: there is no
 * server-side canned natal prose. The canned natal lines are the client's
 * per-sign `tu.natal.*` catalog (single source of truth). So a null return here
 * means "no AI story — fall back to the existing canned natal lines": the
 * dispatcher persists nothing and the client keeps rendering its canned
 * composition. This is the honest server-side equivalent of the horoscope's
 * canned fallback, without duplicating the catalog.
 *
 * `RateLimitedError` is rethrown so the caller can decide (persist canned vs.
 * retry later) — the same contract `getHoroscope` uses.
 */
export const getNatalStory = async (
  input: GetNatalStoryInput,
  log?: FastifyBaseLogger | undefined,
): Promise<AiInsightResult | null> => {
  const { summary, locale } = input
  const settings = aiSettings()
  if (!isAiConfigured(settings)) return null
  const { provider, timeoutMs } = settings

  const systemMessage = buildNatalStorySystemMessage(locale, summary.tier)
  const baseUserMessage = buildNatalStoryPrompt(summary)
  let userMessage = baseUserMessage

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    const signal = AbortSignal.timeout(timeoutMs)
    const aiOptions: CallAiOptions = log ? { surface: 'natal-story', log } : { surface: 'natal-story' }
    let result: AiInsightResult | null
    try {
      result = await callAi(systemMessage, userMessage, signal, aiOptions)
    } catch (err) {
      if (err instanceof RateLimitedError) {
        log?.warn(`[ai] ${provider} natal-story rate limited (429)`)
        throw err
      }
      const message = err instanceof Error ? err.message : String(err)
      log?.warn(`[ai] ${provider} natal-story error: ${message}`)
      return null
    }

    if (!result) return null

    const validation = validateNatalOutput({ output: result, summary, locale })
    if (validation.ok) return result

    log?.warn(
      `[ai] natal-story validation failed (attempt ${attempt}/${MAX_ATTEMPTS}): ${validation.violations.length} violation(s)`,
    )
    userMessage = `${baseUserMessage}${strictCorrection(validation.violations)}`
  }

  log?.warn('[ai] natal-story falling back to canned natal lines')
  return null
}
