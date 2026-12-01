import type { FastifyBaseLogger } from 'fastify'
import type { SupportedLocale } from '@tides/translations'
import { callAiRaw, isAiConfigured, type CallAiOptions } from '../ai-client'
import { aiSettings } from '../config'
import { RateLimitedError } from '../errors'
import type { ReflectionLens } from '../reflection-lens'
import {
  buildDailyReadingPrompt,
  buildDailyReadingSystemMessage,
  type DailyReadingPromptInput,
} from './build-reading-prompt'
import { parseReadingJson, type ReadingParse } from './parse-reading-json'

export type GetReadingInput = {
  locale: SupportedLocale
  lens?: ReflectionLens
  prompt: DailyReadingPromptInput
  offeredRefs: ReadonlySet<string>
}

export const earlierWordsIn = (prompt: DailyReadingPromptInput): string[] => [
  ...prompt.earlier.flatMap((passage) => passage.sentences),
  ...(prompt.returningTo ? [prompt.returningTo.label] : []),
]

const isAbortError = (err: unknown): boolean =>
  (typeof DOMException !== 'undefined' && err instanceof DOMException && err.name === 'AbortError') ||
  (err instanceof Error && err.name === 'TimeoutError')

export const getReading = async (
  input: GetReadingInput,
  log?: FastifyBaseLogger | undefined,
): Promise<ReadingParse | null> => {
  const settings = aiSettings()
  if (!isAiConfigured(settings)) return null
  const { provider, timeoutMs } = settings

  const systemMessage = buildDailyReadingSystemMessage(input.locale, input.lens)
  const userMessage = buildDailyReadingPrompt(input.prompt)
  const signal = AbortSignal.timeout(timeoutMs)
  const aiOptions: CallAiOptions = log ? { surface: 'insight-daily', log } : { surface: 'insight-daily' }

  let text: string | null
  try {
    text = await callAiRaw(systemMessage, userMessage, signal, aiOptions)
  } catch (err) {
    if (err instanceof RateLimitedError) {
      log?.warn(`[ai] ${provider} reading rate limited (429)`)
      throw err
    }
    if (isAbortError(err)) {
      log?.warn(`[ai] ${provider} reading timed out after ${timeoutMs}ms`)
    } else if (err instanceof TypeError) {
      log?.warn(`[ai] ${provider} reading network error: ${err.message}`)
    } else {
      const message = err instanceof Error ? err.message : String(err)
      log?.warn(`[ai] ${provider} reading error: ${message}`)
    }
    return null
  }

  if (!text) return null
  return parseReadingJson(text, {
    offeredRefs: input.offeredRefs,
    locale: input.locale,
    entry: input.prompt.reflection,
    earlierWords: earlierWordsIn(input.prompt),
  })
}
