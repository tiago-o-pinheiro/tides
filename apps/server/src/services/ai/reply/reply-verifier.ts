import type { FastifyBaseLogger } from 'fastify'
import type { SupportedLocale } from '@tides/translations'
import { callAiRaw } from '../ai-client'
import { REPLY_VERIFIER_EXAMPLES, REPLY_VERIFIER_INSTRUCTIONS } from './reply-verifier-prompt-text'

export type VerifierSurface = 'turn1' | 'turn2'

export type VerifierPersonWords = {
  entry: string
  replies: readonly string[]
  earlier: readonly { when: string; sentences: readonly string[] }[]
}

export type VerifierSuppliedContext = {
  labels: readonly string[]
  observations: readonly { observation: string; evidence: string }[]
}

export type VerifierInput = {
  locale: SupportedLocale
  surface: VerifierSurface
  personWords: VerifierPersonWords
  suppliedContext: VerifierSuppliedContext
  readingQuestion?: string | null | undefined
  answer: string
}

export type VerifierExample = {
  input: VerifierInput
  output: { supported: boolean; unsupported: string[] }
}

type UnavailableReason = 'timeout' | 'error' | 'failed' | 'parse'

export type VerifierVerdict =
  | { kind: 'supported' }
  | { kind: 'unsupported'; spans: string[] }
  | { kind: 'unavailable' }

const QUESTION_FIELD = 'Question answered by Reply 1'

const userMessageObjectOf = (input: VerifierInput): Record<string, unknown> => {
  const { personWords, suppliedContext } = input
  const [first, second] = personWords.replies
  const words: Record<string, unknown> = {
    "Today's entry": personWords.entry,
    ...(first === undefined ? {} : { 'Reply 1': first }),
  }
  const question = input.readingQuestion?.trim() ? { [QUESTION_FIELD]: input.readingQuestion } : {}
  if (input.surface === 'turn1') {
    return { Locale: input.locale, Surface: 'turn1', "Person's words": words, ...question, Answer: input.answer }
  }
  return {
    Locale: input.locale,
    Surface: 'turn2',
    "Person's words": {
      ...words,
      ...(second === undefined ? {} : { 'Reply 2': second }),
      'Earlier entries': personWords.earlier.map((passage) => ({ When: passage.when, Sentences: passage.sentences })),
    },
    'Supplied context': {
      Labels: suppliedContext.labels,
      'Affirmed awareness observations': suppliedContext.observations.map((item) => ({
        Observation: item.observation,
        Evidence: item.evidence,
      })),
    },
    ...question,
    Answer: input.answer,
  }
}

const renderUserMessage = (input: VerifierInput): string => JSON.stringify(userMessageObjectOf(input))

const renderExample = (example: VerifierExample, index: number): string =>
  [`Example ${index + 1}`, `Input: ${renderUserMessage(example.input)}`, `Output: ${JSON.stringify(example.output)}`].join('\n')

export const buildVerifierMessages = (input: VerifierInput): { system: string; user: string } => ({
  system: [REPLY_VERIFIER_INSTRUCTIONS, 'Calibration examples', ...REPLY_VERIFIER_EXAMPLES.map(renderExample)].join('\n\n'),
  user: renderUserMessage(input),
})

export const verifierRetryHint = (spans: readonly string[]): string =>
  `Your previous answer was rejected for unsupported content: ${JSON.stringify(spans)}. Write a new answer using only the person’s supported meaning; preserve who did or wants what, negation, uncertainty, conditions and stated needs.`

export const parseVerifierVerdict = (raw: string, answer: string): VerifierVerdict => {
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return { kind: 'unavailable' }
  }
  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) return { kind: 'unavailable' }
  const keys = Object.keys(parsed).sort()
  if (keys.length !== 2 || keys[0] !== 'supported' || keys[1] !== 'unsupported') return { kind: 'unavailable' }
  const { supported, unsupported } = parsed as { supported: unknown; unsupported: unknown }
  if (typeof supported !== 'boolean' || !Array.isArray(unsupported)) return { kind: 'unavailable' }
  if (!unsupported.every((span) => typeof span === 'string')) return { kind: 'unavailable' }
  if (supported) return unsupported.length === 0 ? { kind: 'supported' } : { kind: 'unavailable' }
  const spans = (unsupported as string[]).filter((span) => span.length > 0 && answer.includes(span))
  return { kind: 'unsupported', spans }
}

export const verifyReplyAnswer = async (
  input: VerifierInput,
  signal: AbortSignal,
  log?: FastifyBaseLogger | undefined,
  now: () => number = Date.now,
): Promise<VerifierVerdict> => {
  const { system, user } = buildVerifierMessages(input)
  const startedAt = now()
  let verdict: VerifierVerdict = { kind: 'unavailable' }
  let unavailableReason: UnavailableReason = 'failed'
  try {
    const raw = await callAiRaw(system, user, signal, {
      surface: 'entry-reply-verify',
      temperature: 0,
      ...(log ? { log } : {}),
    })
    if (raw) {
      verdict = parseVerifierVerdict(raw, input.answer)
      unavailableReason = 'parse'
    }
  } catch (error) {
    verdict = { kind: 'unavailable' }
    unavailableReason = signal.aborted || (error instanceof Error && error.name === 'AbortError') ? 'timeout' : 'error'
  }
  log?.info(
    {
      event: 'ai.reply_verify',
      surface: input.surface,
      verdict: verdict.kind,
      spanCount: verdict.kind === 'unsupported' ? verdict.spans.length : 0,
      ...(verdict.kind === 'unavailable' ? { reason: unavailableReason } : {}),
      latencyMs: now() - startedAt,
    },
    '[ai] reply verifier verdict',
  )
  return verdict
}
