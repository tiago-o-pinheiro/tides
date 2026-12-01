import type { FastifyBaseLogger } from 'fastify'
import { aiSettings } from './config'
import { moderationChunks } from './moderation-chunks'

const OPENAI_MODERATIONS_URL = 'https://api.openai.com/v1/moderations'
const OPENAI_MODERATION_MODEL = 'omni-moderation-latest'

const SELF_HARM_CATEGORIES = [
  'self-harm',
  'self-harm/intent',
  'self-harm/instructions',
] as const

type ModerationResponse = {
  results?: Array<{
    categories?: Record<string, boolean>
  }>
}

const isSelfHarmFlagged = (categories: Record<string, boolean> | undefined): boolean =>
  categories !== undefined &&
  SELF_HARM_CATEGORIES.some((category) => categories[category] === true)

const readSelfHarmVerdict = (data: ModerationResponse, inputCount: number): boolean | null => {
  const results = data.results ?? []
  if (results.some((result) => isSelfHarmFlagged(result.categories))) return true
  if (inputCount > 1 && results.length < inputCount) return null
  return false
}

/**
 * Resolves to `null` when screening did not complete — no key, a non-OK
 * response, a timeout, a network failure. Callers must treat `null` as "no
 * verdict" and never as "clean": a caller that collapses it into `false`
 * silently clears a crisis flag that a previous, successful screening raised.
 */
export const screenSelfHarm = async (
  reflection: string,
  signal: AbortSignal,
  log?: FastifyBaseLogger | undefined,
): Promise<boolean | null> => {
  const apiKey = aiSettings().moderationApiKey
  if (!apiKey) return null

  const chunks = moderationChunks(reflection)
  try {
    const res = await fetch(OPENAI_MODERATIONS_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: OPENAI_MODERATION_MODEL,
        input: chunks.length === 1 ? reflection : chunks,
      }),
      signal,
    })

    if (!res.ok) return null
    const data = (await res.json()) as ModerationResponse
    return readSelfHarmVerdict(data, chunks.length)
  } catch (err) {
    const isAbort =
      (typeof DOMException !== 'undefined' &&
        err instanceof DOMException &&
        (err.name === 'AbortError' || err.name === 'TimeoutError')) ||
      (err instanceof Error && (err.name === 'AbortError' || err.name === 'TimeoutError'))
    if (isAbort) {
      log?.warn(
        { event: 'ai.moderation.timeout' },
        '[ai] moderation screening timed out; no verdict',
      )
    } else {
      log?.warn(
        { event: 'ai.moderation.failed' },
        '[ai] moderation screening did not complete; no verdict',
      )
    }
    return null
  }
}
