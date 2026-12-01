import type { FastifyBaseLogger } from 'fastify'
import { screenSelfHarm } from '../../../services/ai/moderation-client'
import { dreamMemoryUser, dreamTextHash } from './_dream-memory-gates'

export const screenDream = async (userId: string, text: string, log?: FastifyBaseLogger) => {
  if (!(await dreamMemoryUser(userId))) return null
  const verdict = await screenSelfHarm(text, AbortSignal.timeout(5000), log)
  return { verdict, textHash: dreamTextHash(text) }
}

export const dreamScreenFields = (
  screen: Awaited<ReturnType<typeof screenDream>>,
  priorFlag: boolean | null = null,
) =>
  screen === null
    ? { safetyFlag: priorFlag === true ? true : null, screenedAt: null, screenedTextHash: null }
    : {
        safetyFlag: screen.verdict ?? priorFlag,
        screenedAt: screen.verdict === null ? null : new Date(),
        screenedTextHash: screen.verdict === null ? null : screen.textHash,
      }
