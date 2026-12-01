import type { FastifyBaseLogger } from 'fastify'
import type { SupportedLocale } from '@tides/translations'
import { callAiRaw, isAiConfigured } from '../ai-client'
import { aiSettings } from '../config'
import { RateLimitedError } from '../errors'
import { buildReplyPrompt, buildReplySystemMessage, type ReplyPromptInput } from './build-reply-prompt'
import { parseReplyJson, parseReplyShape } from './parse-reply-json'
import { replyRetryHint } from './reply-retry-hint'
import { verifierRetryHint, verifyReplyAnswer } from './reply-verifier'

export const REPLY_DEADLINE_MS = 12_000
export const REPLY_SECOND_ATTEMPT_MIN_REMAINING_MS = 4_000

export type GetReplyInput = ReplyPromptInput & { locale: SupportedLocale }

const MAX_ATTEMPTS = 2

type ReplyAttempt = { reply: string | null; hint: string | null }

export const MAX_VERIFIER_CALLS = 2

type VerifierBudget = { used: number }

const verifiedReplyOf = async (
  input: GetReplyInput,
  shaped: string,
  raw: string,
  signal: AbortSignal,
  log: FastifyBaseLogger | undefined,
  budget: VerifierBudget,
): Promise<ReplyAttempt> => {
  const options = { locale: input.locale, entry: input.entry, replyNow: input.replyNow }
  const lexicalFallback = (): ReplyAttempt => {
    const reply = parseReplyJson(raw, options)
    return reply !== null
      ? { reply, hint: null }
      : { reply: null, hint: replyRetryHint(raw, input.locale, input.entry, input.replyNow) }
  }
  if (budget.used >= MAX_VERIFIER_CALLS) return lexicalFallback()
  budget.used += 1
  const verdict = await verifyReplyAnswer(
    {
      locale: input.locale,
      surface: 'turn1',
      personWords: { entry: input.entry, replies: [input.replyNow], earlier: [] },
      suppliedContext: { labels: [], observations: [] },
      readingQuestion: input.reading.question,
      answer: shaped,
    },
    signal,
    log,
  )
  if (verdict.kind === 'supported') return { reply: shaped, hint: null }
  if (verdict.kind === 'unsupported') {
    return { reply: null, hint: verifierRetryHint(verdict.spans.length > 0 ? verdict.spans : [shaped]) }
  }
  return lexicalFallback()
}

const attemptReply = async (
  input: GetReplyInput,
  signal: AbortSignal,
  log: FastifyBaseLogger | undefined,
  hint: string | null,
  budget: VerifierBudget,
): Promise<ReplyAttempt> => {
  const prompt = hint === null ? buildReplyPrompt(input) : `${buildReplyPrompt(input)}\n${hint}`
  const text = await callAiRaw(buildReplySystemMessage(), prompt, signal, {
    surface: 'entry-reply',
    ...(log ? { log } : {}),
  })
  if (!text) return { reply: null, hint: null }
  const shaped = parseReplyShape(text, { locale: input.locale, entry: input.entry, replyNow: input.replyNow })
  if (shaped === null) {
    return { reply: null, hint: replyRetryHint(text, input.locale, input.entry, input.replyNow) }
  }
  return verifiedReplyOf(input, shaped, text, signal, log, budget)
}

export const getReply = async (
  input: GetReplyInput,
  log?: FastifyBaseLogger | undefined,
  now: () => number = Date.now,
): Promise<string | null> => {
  if (!isAiConfigured(aiSettings())) return null
  const deadline = now() + REPLY_DEADLINE_MS

  let hint: string | null = null
  const budget: VerifierBudget = { used: 0 }
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    const remaining = deadline - now()
    if (remaining <= 0) return null
    if (attempt > 1 && remaining < REPLY_SECOND_ATTEMPT_MIN_REMAINING_MS) return null
    try {
      const result = await attemptReply(input, AbortSignal.timeout(remaining), log, hint, budget)
      if (result.reply !== null) return result.reply
      hint = result.hint
    } catch (err) {
      if (err instanceof RateLimitedError) {
        log?.warn({ event: 'ai.rate_limited' }, '[ai] reply rate limited; answering canned')
        return null
      }
      log?.warn({ event: 'ai.reply.failed' }, '[ai] reply attempt failed')
    }
  }
  return null
}
