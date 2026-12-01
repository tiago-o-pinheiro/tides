import type { SupportedLocale } from '@tides/translations'
import { ENGLISH_INFINITIVE_GOVERNORS } from './reply-lexicons'
import { groundingKeys } from './reply-grounding'
import { foldText, isFunctionWord, tokensOf } from './reply-text-tools'

const NEED = /\b(?:necesit\p{L}*|precis\p{L}*|need\p{L}*)\b/u
const TIME =
  /\b(?:tiempo|tempo|time|dias?|days?|semanas?|weeks?|mes(?:es)?|months?|horas?|hours?|hasta|ate|until)\b/u
const ENGLISH_NON_PURPOSE_TO = '(?:the|a|an|my|your|her|his|him|me|them|us|you|it|this|that|be)'
const ANSWER_MARKERS: Record<SupportedLocale, RegExp> = {
  es: /\b(?:antes de que|antes de|para)\b/gu,
  'pt-br': /\b(?:antes de|para|pra)\b/gu,
  en: new RegExp(
    `\\b(?:to deal with|in order to|before|so that|to(?= (?!${ENGLISH_NON_PURPOSE_TO}\\b)\\p{L}+))\\b`,
    'gu',
  ),
}
const REPLY_MARKERS = new RegExp(
  `\\b(?:antes de que|antes de|a fin de|para|pra|hasta que|ate que|in order to|to deal with|so that|before|until|to(?= (?!${ENGLISH_NON_PURPOSE_TO}\\b)\\p{L}+))\\b`,
  'gu',
)
const CLAUSE_END = /[,.!?;:]|\b(?:sobre|about|regarding|acerca|a respeito)\b/u

const addressesPerson = (following: string): boolean => /^\s+(?:(?:a|o|as|os|la|el|los|las)\s+)?\p{Lu}/u.test(following)

const clauseAfter = (folded: string, markerEnd: number): string => folded.slice(markerEnd).split(CLAUSE_END)[0] ?? ''

type PurposeClause = { keys: Set<string>; condition: string[] }

const CONDITION_MARKER = /\b(?:si|if|unless|caso|siempre que|as long as)\b/u

const contentKeysOf = (clause: string, locale: SupportedLocale): string[][] => {
  const tokens = tokensOf(clause)
  return tokens.flatMap((token, index) =>
    isFunctionWord(token, locale, tokens[index + 1]) ? [] : [groundingKeys(token, locale)],
  )
}

const sentenceTailAfter = (folded: string, clauseEnd: number): string => {
  const tail = folded.slice(clauseEnd).split(/[.!?\n]/u)[0] ?? ''
  return tail
}

const replyPurposeClauses = (replyNow: string, locale: SupportedLocale): PurposeClause[] => {
  const folded = foldText(replyNow)
  return [...folded.matchAll(REPLY_MARKERS)].map((match) => {
    const start = match.index + match[0].length
    const clause = clauseAfter(folded, start)
    const tail = sentenceTailAfter(folded, start + clause.length)
    const conditionAt = tail.search(CONDITION_MARKER)
    const condition = conditionAt < 0 ? [] : contentKeysOf(tail.slice(conditionAt), locale).flat()
    return { keys: new Set(contentKeysOf(clause, locale).flat()), condition }
  })
}

const licensedBy = (clause: PurposeClause, answerKeys: readonly string[][], answerAll: ReadonlySet<string>): boolean =>
  answerKeys.every((keys) => keys.some((key) => clause.keys.has(key))) &&
  clause.condition.every((key) => answerAll.has(key))

export const timePurposeAdded = (text: string, replyNow: string, locale: SupportedLocale): boolean => {
  const reply = foldText(replyNow)
  if (!NEED.test(reply) || !TIME.test(reply)) return false
  const answer = foldText(text)
  if (!NEED.test(answer)) return false
  const suppliedClauses = replyPurposeClauses(replyNow, locale)
  const answerAll = new Set(contentKeysOf(answer, locale).flat())
  const original = text.normalize('NFC')
  return [...answer.matchAll(ANSWER_MARKERS[locale])].some((match) => {
    const marker = match[0]
    if (locale === 'en' && (marker === 'to' || marker === 'to deal with')) {
      const previousToken = tokensOf(answer.slice(0, match.index)).at(-1)
      if (previousToken !== undefined && ENGLISH_INFINITIVE_GOVERNORS.has(previousToken)) return false
    }
    if (/^(?:para|pra)$/u.test(marker) && addressesPerson(original.slice(match.index + marker.length))) return false
    const answerKeys = contentKeysOf(clauseAfter(answer, match.index + marker.length), locale)
    if (answerKeys.length === 0) return false
    return !suppliedClauses.some((clause) => licensedBy(clause, answerKeys, answerAll))
  })
}
