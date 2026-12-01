import type { SupportedLocale } from '@tides/translations'
import { replyLanguageHolds } from '../reading/reading-language'
import { unsupportedContent } from './reply-grounding'
import { invalidTextRules, timePurposeAdded, type ReplyTextRule } from './reply-guards'

const RULE_HINTS: Record<Exclude<ReplyTextRule, 'ungrounded-content'>, string> = {
  'question-in-text': 'it contained a question or an invitation; write none',
  'hedge-made-decision': 'it turned a possibility, wish or fear into a decision or plan; keep their hedge',
  'unsupported-purpose': 'it added a purpose or benefit that Reply now did not state',
  'banned-opening': 'it began with a verb about their writing or speaking; begin with the concrete content',
  'foreign-closing': 'it used a closing line from another language',
  'gendered-wording': 'it assigned the reader a gender; use a noun, a verb or a form that does not change',
  'quarrel-calque': 'it used a calque for a quarrel; use the natural word for it',
  'contrast-dropped': 'it kept a claim the person corrected; keep their rejection or leave that claim out',
}

const groundingHint = (
  text: string,
  replyNow: string,
  locale: SupportedLocale,
  entry: string,
): string => {
  if (timePurposeAdded(text, replyNow, locale)) return 'it added a purpose that Reply now did not state'
  const unsupported = unsupportedContent(text, `${entry} ${replyNow}`, locale)
  if (unsupported.names.length > 0) return 'it used a name that is in neither text'
  if (unsupported.numbers.length > 0) return 'it used a number that is in neither text'
  if (unsupported.meta.length > 0) return 'it spoke about the writing or the reading instead of their situation'
  return 'it used words that are in neither text; stay with their own words'
}

export const replyRetryHint = (
  raw: string,
  locale: SupportedLocale,
  entry: string,
  replyNow: string,
): string | null => {
  let text: unknown
  try {
    text = (JSON.parse(raw) as { text?: unknown }).text
  } catch {
    return null
  }
  if (typeof text !== 'string') return null
  if (!replyLanguageHolds(text.trim(), locale)) {
    return 'Your previous answer was rejected: it was not written in the language of the entry. Write a new answer.'
  }
  const rules = invalidTextRules(text.trim(), replyNow, locale, entry)
  if (rules.length === 0) return null
  const reasons = rules.map((rule) =>
    rule === 'ungrounded-content' ? groundingHint(text, replyNow, locale, entry) : RULE_HINTS[rule],
  )
  return `Your previous answer was rejected: ${[...new Set(reasons)].join('; ')}. Write a new answer.`
}
