import { aiSettings, type AiSettings } from './config'
import { SURFACE_EFFORT, type AiEffort, type AiSurface } from './effort'
import { recordAiUsage, type AiUsageCall } from './ai-usage-recorder'
import { parseAiJsonBody, type AiInsightResult } from './parse-ai-json'
import { AI_PROVIDERS, type AiProviderName } from './providers/registry'
import type { AiCompletion, AiCompletionUsage } from './providers/types'

type AiLog = {
  info: (obj: Record<string, unknown>, msg: string) => void
  warn: (obj: Record<string, unknown>, msg: string) => void
}

export type CallAiOptions = {
  surface: AiSurface
  log?: AiLog
  temperature?: number
}

type AiRoute = {
  provider: AiProviderName
  baseUrl: string
  apiKey: string
  effort: AiEffort
  model: string
}

const JSON_FENCE = /^\s*```(?:json)?[^\S\n]*\n?([\s\S]*?)\n?\s*```\s*$/i

export const stripJsonFence = (text: string): string => {
  const fenced = JSON_FENCE.exec(text)?.[1]
  return fenced === undefined ? text : fenced.trim()
}

export const isAiConfigured = (settings: AiSettings = aiSettings()): boolean =>
  settings.provider !== null && settings.apiKey !== null && settings.models.standard !== null

const resolveRoute = (settings: AiSettings, surface: AiSurface): AiRoute | null => {
  if (!isAiConfigured(settings)) return null
  const { provider, baseUrl, apiKey } = settings
  const effort = SURFACE_EFFORT[surface]
  const model = settings.models[effort]
  if (provider === null || baseUrl === null || apiKey === null || model === null) return null
  return { provider, baseUrl, apiKey, effort, model }
}

const logCogs = (options: CallAiOptions, route: AiRoute, usage: AiCompletionUsage | null): void => {
  if (!options.log || !usage) return
  options.log.info(
    {
      event: 'ai_cogs',
      surface: options.surface,
      provider: route.provider,
      effort: route.effort,
      model: route.model,
      promptTokens: usage.promptTokens,
      completionTokens: usage.completionTokens,
      totalTokens: usage.totalTokens,
    },
    '[ai] cogs',
  )
}

export const callAiRaw = async (
  systemMessage: string,
  userMessage: string,
  signal: AbortSignal,
  options: CallAiOptions,
): Promise<string | null> => {
  const route = resolveRoute(aiSettings(), options.surface)
  if (!route) return null

  const usageCall: AiUsageCall = {
    surface: options.surface,
    provider: route.provider,
    model: route.model,
  }

  let completion: AiCompletion
  try {
    completion = await AI_PROVIDERS[route.provider].adapter.complete({
      baseUrl: route.baseUrl,
      apiKey: route.apiKey,
      model: route.model,
      system: systemMessage,
      user: userMessage,
      signal,
      ...(options.temperature === undefined ? {} : { temperature: options.temperature }),
    })
  } catch (error) {
    recordAiUsage(usageCall, { kind: 'failed' })
    throw error
  }

  if (completion.kind === 'failed') {
    recordAiUsage(usageCall, { kind: 'failed' })
    options.log?.warn(
      {
        event: 'ai.provider_error',
        surface: options.surface,
        provider: route.provider,
        model: route.model,
        status: completion.status,
      },
      '[ai] provider answered with an error status',
    )
    return null
  }

  recordAiUsage(usageCall, { kind: 'completed', usage: completion.usage })
  logCogs(options, route, completion.usage)
  return completion.text === null ? null : stripJsonFence(completion.text)
}

export const callAi = async (
  systemMessage: string,
  userMessage: string,
  signal: AbortSignal,
  options: CallAiOptions,
): Promise<AiInsightResult | null> => {
  const text = await callAiRaw(systemMessage, userMessage, signal, options)
  if (!text) return null
  return parseAiJsonBody(text)
}
