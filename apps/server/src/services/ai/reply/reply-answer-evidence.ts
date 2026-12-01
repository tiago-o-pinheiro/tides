import type { SupportedLocale } from '@tides/translations'
import type { ReplyAnswerPromptInput } from './build-reply-answer-prompt'
import { NEED_PHRASES } from './reply-answer-lexicons'
import { frameVocabularyOf, withoutAttributionFrames } from './reply-answer-frame'
import { hasGenderedSelfDescription } from './reply-gender'
import { groundingKeys, groundingViolated, unsupportedContent } from './reply-grounding'
import { polarityFlipped } from './reply-polarity'
import { foldText, hasPhrase, isFunctionWord, paddedOf, tokensOf } from './reply-text-tools'
import { timePurposeAdded } from './reply-time-purpose'

export const ANSWER_RELATIONAL_TOKENS_MAX = 3

export type ReplyAnswerEvidence = {
  statedByPerson: string
  supplied: string
}

export type ReplyAnswerTextRule = 'ungrounded-content' | 'gendered-wording' | 'purpose-added' | 'unstated-need'

const NEED_VERB = /\b(?:necesit\p{L}*|precis\p{L}*|need\p{L}*)\b/gu
const COMPLEMENT_END = /[,.!?;:\n]|\b(?:antes de|antes|para|pra|before|until|hasta|ate|porque|because|y|e|and|pero|mas|but)\b/u

export const replyAnswerEvidenceOf = (input: ReplyAnswerPromptInput): ReplyAnswerEvidence => {
  const statedByPerson = [
    input.entry,
    input.turnOne.reply,
    input.turnTwo,
    ...input.earlier.flatMap((passage) => passage.sentences),
  ].join(' ')
  const supplied = [
    statedByPerson,
    ...input.earlier.map((passage) => passage.when),
    ...input.labels,
    ...input.observations.flatMap((observation) => [observation.sentence, observation.evidence]),
  ].join(' ')
  return { statedByPerson, supplied }
}

const complementsAfterNeed = (text: string, locale: SupportedLocale): string[][][] => {
  const folded = foldText(text)
  return [...folded.matchAll(NEED_VERB)].map((match) => {
    const tail = folded.slice(match.index + match[0].length).replace(/^\s+(?:de|to)\b/u, '')
    const complement = tail.split(COMPLEMENT_END)[0] ?? ''
    const tokens = tokensOf(complement)
    return tokens.flatMap((token, index) =>
      isFunctionWord(token, locale, tokens[index + 1]) ? [] : [groundingKeys(token, locale)],
    )
  })
}

const needsInAnswer = (text: string, locale: SupportedLocale): boolean =>
  NEED_PHRASES[locale].some((phrase) => hasPhrase(paddedOf(text), phrase))

const needNotStated = (text: string, evidence: ReplyAnswerEvidence, locale: SupportedLocale): boolean => {
  if (!needsInAnswer(text, locale)) return false
  const stated = complementsAfterNeed(evidence.statedByPerson, locale)
  return complementsAfterNeed(text, locale).some(
    (answered) =>
      answered.length === 0 ||
      !stated.some((held) => answered.every((keys) => keys.some((key) => held.some((heldKeys) => heldKeys.includes(key))))),
  )
}

export const unsupportedInAnswer = (text: string, evidence: ReplyAnswerEvidence, locale: SupportedLocale) =>
  unsupportedContent(withoutAttributionFrames(text), `${evidence.supplied} ${frameVocabularyOf(locale)}`, locale)

export const hardAnswerRules = (
  text: string,
  evidence: ReplyAnswerEvidence,
  locale: SupportedLocale,
): ReplyAnswerTextRule[] => {
  const { names, numbers, meta } = unsupportedInAnswer(text, evidence, locale)
  const rules: ReplyAnswerTextRule[] = []
  if (names.length > 0 || numbers.length > 0 || meta.length > 0) rules.push('ungrounded-content')
  if (hasGenderedSelfDescription(text)) rules.push('gendered-wording')
  return rules
}

export const invalidAnswerRules = (
  text: string,
  evidence: ReplyAnswerEvidence,
  locale: SupportedLocale,
): ReplyAnswerTextRule[] => {
  const rules: ReplyAnswerTextRule[] = []
  if (
    groundingViolated(unsupportedInAnswer(text, evidence, locale), { relationalMax: ANSWER_RELATIONAL_TOKENS_MAX }) ||
    polarityFlipped(text, evidence.supplied, locale)
  ) {
    rules.push('ungrounded-content')
  }
  if (hasGenderedSelfDescription(text)) rules.push('gendered-wording')
  if (timePurposeAdded(text, evidence.statedByPerson, locale)) rules.push('purpose-added')
  if (needNotStated(text, evidence, locale)) rules.push('unstated-need')
  return rules
}
