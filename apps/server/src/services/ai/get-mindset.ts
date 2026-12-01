import type { FastifyBaseLogger } from 'fastify'
import { callAi, isAiConfigured, type CallAiOptions } from './ai-client'
import { aiSettings } from './config'
import { RateLimitedError } from './errors'
import type { AiInsightResult } from './parse-ai-json'
import {
  buildMindsetSystemMessage,
  buildMindsetPrompt,
  type MindsetPromptInput,
} from './build-mindset-prompt'
import {
  buildReadingMindsetPrompt,
  buildReadingMindsetSystemMessage,
  type ReadingMindsetExtras,
} from './reading/build-reading-mindset-prompt'

export type GetMindsetInput = MindsetPromptInput & { reading?: ReadingMindsetExtras }

export const getMindset = async (
  input: GetMindsetInput,
  log?: FastifyBaseLogger | undefined,
): Promise<AiInsightResult | null> => {
  const settings = aiSettings()
  if (!isAiConfigured(settings)) return null
  const { provider, timeoutMs } = settings

  const systemMessage = input.reading
    ? buildReadingMindsetSystemMessage(input.locale, input.memory)
    : buildMindsetSystemMessage(input.locale, input.memory)
  const userMessage = input.reading
    ? buildReadingMindsetPrompt(input, input.reading)
    : buildMindsetPrompt(input)

  const signal = AbortSignal.timeout(timeoutMs)
  const aiOptions: CallAiOptions = log ? { surface: 'mindset', log } : { surface: 'mindset' }

  try {
    return await callAi(systemMessage, userMessage, signal, aiOptions)
  } catch (err) {
    if (err instanceof RateLimitedError) {
      log?.warn(`[ai] ${provider} mindset rate limited (429)`)
      throw err
    }
    const isAbort =
      (typeof DOMException !== 'undefined' &&
        err instanceof DOMException &&
        err.name === 'AbortError') ||
      (err instanceof Error && err.name === 'TimeoutError')
    if (isAbort) {
      log?.warn(`[ai] ${provider} mindset timed out after ${timeoutMs}ms`)
    } else if (err instanceof TypeError) {
      log?.warn(`[ai] ${provider} mindset network error: ${err.message}`)
    } else {
      const message = err instanceof Error ? err.message : String(err)
      log?.warn(`[ai] ${provider} mindset error: ${message}`)
    }
    return null
  }
}
