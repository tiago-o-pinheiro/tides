import type { FastifyBaseLogger } from 'fastify'
import { callAiRaw, isAiConfigured, type CallAiOptions } from './ai-client'
import { aiSettings } from './config'
import type { AiSurface } from './effort'
import { RateLimitedError } from './errors'
import { parseMemoryOnlyBody, type AiMemoryBlock } from './parse-ai-json'
import {
  buildExtractionPrompt,
  buildExtractionSystemMessage,
  type ExtractionPromptInput,
} from './build-extraction-prompt'

export type MemoryExtractionSurface = Extract<AiSurface, `memory-${string}`>

export const getMemoryExtraction = async (
  input: ExtractionPromptInput,
  log?: FastifyBaseLogger | undefined,
  surface: MemoryExtractionSurface = 'memory-backfill',
): Promise<AiMemoryBlock | null> => {
  const settings = aiSettings()
  if (!isAiConfigured(settings)) return null
  const { provider, timeoutMs } = settings

  const systemMessage = buildExtractionSystemMessage(input.entryLabels !== undefined)
  const userMessage = buildExtractionPrompt(input)

  const signal = AbortSignal.timeout(timeoutMs)
  const aiOptions: CallAiOptions = log ? { surface, log } : { surface }

  let text: string | null
  try {
    text = await callAiRaw(systemMessage, userMessage, signal, aiOptions)
  } catch (err) {
    if (err instanceof RateLimitedError) {
      log?.warn(`[ai] ${provider} ${surface} rate limited (429)`)
      throw err
    }
    if (surface === 'memory-dream') {
      log?.warn(
        { event: 'dream.memory.provider_failed', provider, surface },
        'Dream extraction unavailable',
      )
      return null
    }
    const message = err instanceof Error ? err.message : String(err)
    log?.warn(`[ai] ${provider} ${surface} error: ${message}`)
    return null
  }

  if (!text) return null
  return parseMemoryOnlyBody(text)
}
