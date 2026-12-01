import type { FastifyBaseLogger } from 'fastify'
import { callAi, isAiConfigured, type CallAiOptions } from './ai-client'
import { aiSettings } from './config'
import { RateLimitedError } from './errors'
import type { AiInsightResult } from './parse-ai-json'
import {
  buildSystemMessage,
  buildWeeklySystemMessage,
  buildDailyPrompt,
  buildWeeklyPrompt,
  type DailyPromptInput,
  type MemoryPrompt,
  type WeeklyPromptInput,
} from './build-prompt'
import type { ReflectionLens } from './reflection-lens'
import type { SupportedLocale } from '@tides/translations'

export type GetInsightInput =
  | {
      cadence: 'daily'
      locale: SupportedLocale
      daily: DailyPromptInput
      memory?: MemoryPrompt
      lens?: ReflectionLens
    }
  | {
      cadence: 'weekly'
      locale: SupportedLocale
      weekly: WeeklyPromptInput
      lens?: ReflectionLens
    }

export const getInsight = async (
  input: GetInsightInput,
  log?: FastifyBaseLogger | undefined,
): Promise<AiInsightResult | null> => {
  const settings = aiSettings()
  if (!isAiConfigured(settings)) return null
  const { provider, timeoutMs } = settings

  const systemMessage =
    input.cadence === 'daily'
      ? buildSystemMessage(input.locale, input.memory, input.lens)
      : buildWeeklySystemMessage(input.locale, input.lens)
  const userMessage =
    input.cadence === 'daily'
      ? buildDailyPrompt({
          ...input.daily,
          locale: input.locale,
          ...(input.memory ? { memory: input.memory } : {}),
        })
      : buildWeeklyPrompt(input.weekly)

  const signal = AbortSignal.timeout(timeoutMs)
  const surface = input.cadence === 'daily' ? 'insight-daily' : 'insight-weekly'
  const aiOptions: CallAiOptions = log ? { surface, log } : { surface }

  try {
    return await callAi(systemMessage, userMessage, signal, aiOptions)
  } catch (err) {
    if (err instanceof RateLimitedError) {
      log?.warn(`[ai] ${provider} rate limited (429)`)
      throw err
    }
    const isAbort =
      (typeof DOMException !== 'undefined' &&
        err instanceof DOMException &&
        err.name === 'AbortError') ||
      (err instanceof Error && err.name === 'TimeoutError')
    if (isAbort) {
      log?.warn(`[ai] ${provider} timed out after ${timeoutMs}ms`)
    } else if (err instanceof TypeError) {
      log?.warn(`[ai] ${provider} network error: ${err.message}`)
    } else {
      const message = err instanceof Error ? err.message : String(err)
      log?.warn(`[ai] ${provider} error: ${message}`)
    }
    return null
  }
}
