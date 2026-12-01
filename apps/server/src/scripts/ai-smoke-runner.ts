import { isAiConfigured, stripJsonFence } from '../services/ai/ai-client'
import type { AiSettings } from '../services/ai/config'
import { AI_EFFORTS, type AiEffort } from '../services/ai/effort'
import { parseAiJsonBody } from '../services/ai/parse-ai-json'
import { AI_PROVIDERS } from '../services/ai/providers/registry'
import type { AiCompletionUsage } from '../services/ai/providers/types'

export const SMOKE_SYSTEM_MESSAGE =
  'You answer connectivity checks. Reply with one JSON object holding exactly two string fields, "title" and "body".'
export const SMOKE_USER_MESSAGE = 'Reply with {"title":"ok","body":"The line is clear."}'

export type AiSmokeResult = {
  effort: AiEffort
  model: string | null
  ok: boolean
  latencyMs: number | null
  usage: AiCompletionUsage | null
  detail: string
}

const failure = (
  effort: AiEffort,
  model: string | null,
  detail: string,
  latencyMs: number | null = null,
): AiSmokeResult => ({
  effort,
  model,
  ok: false,
  latencyMs,
  usage: null,
  detail,
})

const describeError = (error: unknown): string =>
  error instanceof Error ? `${error.name}: ${error.message}` : String(error)

const smokeEffort = async (settings: AiSettings, effort: AiEffort, now: () => number): Promise<AiSmokeResult> => {
  const { provider, baseUrl, apiKey } = settings
  const model = settings.models[effort]
  if (!isAiConfigured(settings) || provider === null || baseUrl === null || apiKey === null || model === null) {
    return failure(effort, model, 'AI is not configured')
  }

  const startedAt = now()
  try {
    const completion = await AI_PROVIDERS[provider].adapter.complete({
      baseUrl,
      apiKey,
      model,
      system: SMOKE_SYSTEM_MESSAGE,
      user: SMOKE_USER_MESSAGE,
      signal: AbortSignal.timeout(settings.timeoutMs),
    })
    const latencyMs = Math.round(now() - startedAt)
    if (completion.kind === 'failed') return failure(effort, model, `HTTP ${completion.status}`, latencyMs)
    const parsed = completion.text === null ? null : parseAiJsonBody(stripJsonFence(completion.text))
    return {
      effort,
      model,
      ok: parsed !== null,
      latencyMs,
      usage: completion.usage,
      detail: parsed === null ? 'reply did not parse as {title, body}' : 'parsed',
    }
  } catch (error) {
    return failure(effort, model, describeError(error), Math.round(now() - startedAt))
  }
}

export const runAiSmoke = async (
  settings: AiSettings,
  now: () => number = () => performance.now(),
): Promise<AiSmokeResult[]> => {
  const results: AiSmokeResult[] = []
  for (const effort of AI_EFFORTS) results.push(await smokeEffort(settings, effort, now))
  return results
}

const formatTokens = (usage: AiCompletionUsage | null): string =>
  usage === null
    ? 'tokens=-'
    : `tokens=${usage.promptTokens ?? '-'}/${usage.completionTokens ?? '-'}/${usage.totalTokens ?? '-'}`

export const formatAiSmokeResult = (provider: string | null, result: AiSmokeResult): string =>
  [
    result.effort.padEnd(8),
    (provider ?? 'none').padEnd(10),
    (result.model ?? 'none').padEnd(28),
    (result.latencyMs === null ? '-' : `${result.latencyMs}ms`).padStart(8),
    formatTokens(result.usage).padEnd(18),
    result.ok ? 'ok' : 'FAIL',
    result.detail,
  ].join('  ')
