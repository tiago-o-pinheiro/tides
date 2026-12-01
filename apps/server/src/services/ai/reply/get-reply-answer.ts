import type { FastifyBaseLogger } from 'fastify'
import { callAiRaw, isAiConfigured } from '../ai-client'
import { aiSettings } from '../config'
import { RateLimitedError } from '../errors'
import {
  buildReplyAnswerPrompt,
  buildReplyAnswerSystemMessage,
  type ReplyAnswerPromptInput,
} from './build-reply-answer-prompt'
import { MAX_VERIFIER_CALLS, REPLY_DEADLINE_MS, REPLY_SECOND_ATTEMPT_MIN_REMAINING_MS } from './get-reply'
import { replyAnswerEvidenceOf } from './reply-answer-evidence'
import { answerShapeRetryHint } from './reply-answer-retry-hint'
import { verifierRetryHint, verifyReplyAnswer } from './reply-verifier'
import { parseReplyAnswerJson, parseReplyAnswerShape, type ParsedReplyAnswer } from './parse-reply-answer-json'

const MAX_ATTEMPTS = 2

type AnswerAttempt = { parsed: ParsedReplyAnswer | null; hint: string | null }

type VerifierBudget = { used: number }

const attemptAnswer = async (
  input: ReplyAnswerPromptInput,
  signal: AbortSignal,
  log: FastifyBaseLogger | undefined,
  hint: string | null,
  budget: VerifierBudget,
): Promise<AnswerAttempt> => {
  const prompt = hint === null ? buildReplyAnswerPrompt(input) : `${buildReplyAnswerPrompt(input)}\n${hint}`
  const text = await callAiRaw(buildReplyAnswerSystemMessage(input.locale), prompt, signal, {
    surface: 'entry-reply-answer',
    ...(log ? { log } : {}),
  })
  if (!text) return { parsed: null, hint: null }
  const evidence = replyAnswerEvidenceOf(input)
  const shaped = parseReplyAnswerShape(text, input.locale, evidence)
  if (shaped === null) return { parsed: null, hint: answerShapeRetryHint(text, input.locale, evidence) }
  if (shaped.kind === 'close') return { parsed: shaped, hint: null }
  if (budget.used >= MAX_VERIFIER_CALLS) return { parsed: parseReplyAnswerJson(text, input.locale, evidence), hint: null }
  budget.used += 1
  const verdict = await verifyReplyAnswer(
    {
      locale: input.locale,
      surface: 'turn2',
      personWords: {
        entry: input.entry,
        replies: [input.turnOne.reply, input.turnTwo],
        earlier: input.earlier.map((passage) => ({ when: passage.when, sentences: passage.sentences })),
      },
      suppliedContext: {
        labels: input.labels,
        observations: input.observations.map((item) => ({ observation: item.sentence, evidence: item.evidence })),
      },
      readingQuestion: input.reading.question,
      answer: shaped.text,
    },
    signal,
    log,
  )
  if (verdict.kind === 'supported') return { parsed: shaped, hint: null }
  if (verdict.kind === 'unsupported') {
    return { parsed: null, hint: verifierRetryHint(verdict.spans.length > 0 ? verdict.spans : [shaped.text]) }
  }
  return { parsed: parseReplyAnswerJson(text, input.locale, evidence), hint: null }
}

export const getReplyAnswer = async (
  input: ReplyAnswerPromptInput,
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
      const attempt = await attemptAnswer(input, AbortSignal.timeout(remaining), log, hint, budget)
      if (attempt.parsed !== null) return attempt.parsed.kind === 'answer' ? attempt.parsed.text : null
      hint = attempt.hint
    } catch (err) {
      if (err instanceof RateLimitedError) {
        log?.warn({ event: 'ai.rate_limited' }, '[ai] reply answer rate limited; answering canned')
        return null
      }
      log?.warn({ event: 'ai.reply_answer.failed' }, '[ai] reply answer attempt failed')
    }
  }
  return null
}
