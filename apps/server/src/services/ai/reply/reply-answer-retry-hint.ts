import type { SupportedLocale } from '@tides/translations'
import { REPLY_ANSWER_SENTENCES_MAX, REPLY_ANSWER_WORDS_MAX } from './reply-answer-lexicons'
import { hardAnswerRules, type ReplyAnswerEvidence, type ReplyAnswerTextRule } from './reply-answer-evidence'
import { answerRegisterHolds } from './parse-reply-answer-json'

const RULE_HINTS: Record<ReplyAnswerTextRule, string> = {
  'ungrounded-content': 'it used a name, a number or a word about the writing that is not in the person’s words',
  'gendered-wording': 'it assigned the reader a gender; use a noun, a verb or a form that does not change',
  'purpose-added': 'it added a purpose that the person did not state',
  'unstated-need': 'it stated a need that the person did not state',
}

const REGISTER_HINT = `it broke the register: no question, no advice or imperative, no first person, at most ${REPLY_ANSWER_SENTENCES_MAX} sentences and ${REPLY_ANSWER_WORDS_MAX} words, in the language of the entry`

const SHAPE_HINT = 'it was not a JSON object with exactly the keys kind and text'

const withPrefix = (reasons: readonly string[]): string =>
  `Your previous answer was rejected: ${[...new Set(reasons)].join('; ')}. Write a new answer.`

export const answerShapeRetryHint = (
  raw: string,
  locale: SupportedLocale,
  evidence: ReplyAnswerEvidence,
): string => {
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return withPrefix([SHAPE_HINT])
  }
  const text = (parsed as { text?: unknown } | null)?.text
  if (typeof text !== 'string') return withPrefix([SHAPE_HINT])
  if (!answerRegisterHolds(text.trim(), locale)) return withPrefix([REGISTER_HINT])
  const rules = hardAnswerRules(text.trim(), evidence, locale)
  return withPrefix(rules.length > 0 ? rules.map((rule) => RULE_HINTS[rule]) : [SHAPE_HINT])
}
