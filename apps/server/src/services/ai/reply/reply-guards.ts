import { translate, type SupportedLocale } from '@tides/translations'
import {
  ENGLISH_INFINITIVE_GOVERNORS,
  NEGATION_WORDS,
  QUARREL_WORDS,
  REPLY_LEXICONS,
} from './reply-lexicons'
import { groundingViolated, unsupportedContent, ungroundedWordsIn } from './reply-grounding'
import { hasGenderedSelfDescription } from './reply-gender'
import { polarityFlipped } from './reply-polarity'
import { replyIsInAnotherLanguage } from './reply-translation'
import { timePurposeAdded } from './reply-time-purpose'
import { hasConditionalVerb, hasHardenedPlan } from './reply-hedges'
import { contentStems, foldText, hasPhrase, isFunctionWord, paddedOf, tokensOf } from './reply-text-tools'

export type ReplyTextRule =
  | 'question-in-text'
  | 'hedge-made-decision'
  | 'unsupported-purpose'
  | 'banned-opening'
  | 'foreign-closing'
  | 'gendered-wording'
  | 'quarrel-calque'
  | 'contrast-dropped'
  | 'ungrounded-content'

const LOCALES: readonly SupportedLocale[] = ['es', 'pt-br', 'en']
const SPANISH_OR_PORTUGUESE: readonly SupportedLocale[] = ['es', 'pt-br']
const QUARREL_CALQUE = 'argumento'
const QUESTION_MARK = /[?¿？﹖︖]/u
const QUOTED_SPAN = /«[^»]*»|“[^”]*”|"[^"]*"/gu
const QUARREL_ARGUMENT_WITH_PERSON =
  /(?:[Úú]ltimo|[Uu]ltimo|[Ee]l|[Oo])\s+argumento\s+(?:con|com)\s+(?:(?:el|la|o|a)\s+)?(?:\p{Lu}|[ée]l\b|ella\b|ele\b|ela\b)/u
const ENGLISH_PURPOSE_MARKER = /\b(?:in order to|to (?!(?:the|a|an|my|your|her|his|him|me|them|us|you|it|this|that|be)\b)\p{L}+)/iu
const IBERIAN_PURPOSE_MARKER = /\b(?:para|pra)\s+\p{L}+(?:ar|er|ir|or)(?:se|me|te|lo|la|le|nos)?(?![\p{L}])/iu

const hasNonNegatedPhrase = (text: string, phrase: string): boolean => {
  const tokens = tokensOf(text)
  const phraseTokens = phrase.split(' ')
  for (let start = 0; start + phraseTokens.length <= tokens.length; start += 1) {
    if (!phraseTokens.every((token, offset) => tokens[start + offset] === token)) continue
    const negated = tokens.slice(Math.max(0, start - 2), start).some((token) => NEGATION_WORDS.has(token))
    if (!negated) return true
  }
  return false
}

const closingPhraseOf = (locale: SupportedLocale): string =>
  tokensOf(translate({ id: 'reply.close.2' }, locale)).join(' ')

const hedgesOrHypothesises = (replyNow: string): boolean => {
  const padded = paddedOf(replyNow)
  return hasConditionalVerb(replyNow) || LOCALES.some((locale) => REPLY_LEXICONS[locale].hedgeHypothetical.some((phrase) => hasPhrase(padded, phrase)))
}

const statesOwnDecision = (replyNow: string): boolean =>
  LOCALES.some((locale) => REPLY_LEXICONS[locale].statedDecision.some((phrase) => hasNonNegatedPhrase(replyNow, phrase)))

const containsPurpose = (replyNow: string, locale: SupportedLocale): boolean => {
  const replyPadded = paddedOf(replyNow)
  if (LOCALES.some((other) => REPLY_LEXICONS[other].benefitPurpose.some((phrase) => hasPhrase(replyPadded, phrase)))) {
    return true
  }
  if (!replyIsInAnotherLanguage(replyNow, locale)) return false
  return ENGLISH_PURPOSE_MARKER.test(replyNow) || IBERIAN_PURPOSE_MARKER.test(foldText(replyNow))
}

const asksOrInvites = (text: string): boolean => {
  if (QUESTION_MARK.test(text)) return true
  const unquotedPadded = paddedOf(text.replace(QUOTED_SPAN, ' '))
  return LOCALES.some((locale) => REPLY_LEXICONS[locale].invitation.some((phrase) => hasPhrase(unquotedPadded, phrase)))
}

const quarrelCalqueFlagged = (text: string, replyNow: string, entry: string): boolean => {
  const context = paddedOf(`${replyNow} ${entry}`)
  if (context.includes(` ${QUARREL_CALQUE} `)) return false
  if (!hasPhrase(paddedOf(text), QUARREL_CALQUE)) return false
  return QUARREL_WORDS.some((word) => hasPhrase(context, word)) || QUARREL_ARGUMENT_WITH_PERSON.test(text.normalize('NFC'))
}

const contrastFrameDropped = (text: string, replyNow: string, locale: SupportedLocale): boolean => {
  const textPadded = paddedOf(text)
  if (REPLY_LEXICONS[locale].contrastOpeners.some((phrase) => hasPhrase(textPadded, phrase))) return false
  const reply = foldText(replyNow.replace(QUOTED_SPAN, ' '))
  const answerStems = new Set(tokensOf(text).flatMap((token) => contentStems(token, locale)))
  return LOCALES.some((other) => REPLY_LEXICONS[other].contrastOpeners.some((phrase) => {
    const opener = new RegExp(`\\b${phrase}\\b`, 'gu')
    return [...reply.matchAll(opener)].some((match) => {
      const rejected = reply.slice(match.index + match[0].length).split(/[,;.!?\n]|\b(?:es que|e que|sino|mas|but)\b/u)[0] ?? ''
      return tokensOf(rejected).some((token, index, tokens) =>
        !isFunctionWord(token, other, tokens[index + 1]) && !REPLY_LEXICONS[other].linkingWords.has(token)
        && contentStems(token, other).some((stem) => answerStems.has(stem)),
      )
    })
  }))
}

export const ungroundedContentWords = (text: string, replyNow: string, locale: SupportedLocale, entry = ''): string[] =>
  ungroundedWordsIn(text, `${entry} ${replyNow}`, locale)

export const hypotheticalDropped = (text: string, replyNow: string, locale: SupportedLocale): boolean => {
  const frames = {
    es: /\bhabria gustado\b/u,
    'pt-br': /\b(?:gostaria de ter|teria gostado de ter)\b/u,
    en: /\bwould have liked to\b/u,
  }
  if (!LOCALES.some((other) => frames[other].test(foldText(replyNow)))) return false
  const answer = foldText(text)
  const hypotheticalSpeech = /\b(?:habria(?:s)? (?:dicho|contado)|teria (?:dito|falado|contado)|(?:would(?:n't)? have|would've) (?:(?:liked to|wanted to) (?:have )?)?(?:said|told))\b/gu
  const asserted = answer.replace(hypotheticalSpeech, '').replace(/\b(?:se|lo|la|le|les|me|te|nos|os|lhe|lhes)\b/gu, ' ')
  return asserted.split(/[.!?;,\n]|\b(?:pero|mas|but)\b/u).some((clause) =>
    REPLY_LEXICONS[locale].saidPhrases.some((phrase) => hasNonNegatedPhrase(clause, phrase)),
  )
}

export { timePurposeAdded }

const hardGroundingViolated = (text: string, source: string, locale: SupportedLocale): boolean => {
  const { names, numbers, meta } = unsupportedContent(text, source, locale)
  return names.length > 0 || numbers.length > 0 || meta.length > 0
}

export const hardTextRules = (
  text: string,
  replyNow: string,
  locale: SupportedLocale,
  entry = '',
): ReplyTextRule[] => {
  const lexicon = REPLY_LEXICONS[locale]
  const textPadded = paddedOf(text)
  const textTokens = tokensOf(text)
  const rules: ReplyTextRule[] = []

  if (asksOrInvites(text)) rules.push('question-in-text')
  const openingStarts = (opening: string): boolean =>
    opening.split(' ').every((token, index) => textTokens[index] === token)
  const situation = paddedOf(`${entry} ${replyNow}`)
  if (lexicon.bannedOpenings.some((opening) => openingStarts(opening)
    && !lexicon.situationOpenings[opening]?.some((phrase) => hasPhrase(situation, phrase)))) {
    rules.push('banned-opening')
  }
  const foreignClosing = LOCALES.filter((other) => other !== locale).some((other) =>
    hasPhrase(textPadded, closingPhraseOf(other)),
  )
  if (foreignClosing) rules.push('foreign-closing')
  if (hasGenderedSelfDescription(text)) rules.push('gendered-wording')
  if (SPANISH_OR_PORTUGUESE.includes(locale) && quarrelCalqueFlagged(text, replyNow, entry)) {
    rules.push('quarrel-calque')
  }
  if (hardGroundingViolated(text, `${entry} ${replyNow}`, locale)) rules.push('ungrounded-content')
  return rules
}

export const lexicalFallbackRules = (
  text: string,
  replyNow: string,
  locale: SupportedLocale,
  entry = '',
): ReplyTextRule[] => {
  const lexicon = REPLY_LEXICONS[locale]
  const textPadded = paddedOf(text)
  const rules: ReplyTextRule[] = []
  const decisionPhrased =
    lexicon.decisionPlan.some((phrase) => hasNonNegatedPhrase(text, phrase)) || hasHardenedPlan(text, locale)
  if (decisionPhrased && hedgesOrHypothesises(replyNow) && !statesOwnDecision(replyNow)) {
    rules.push('hedge-made-decision')
  }
  if (lexicon.benefitPurpose.some((phrase) => hasPhrase(textPadded, phrase)) && !containsPurpose(replyNow, locale)) {
    rules.push('unsupported-purpose')
  }
  if (contrastFrameDropped(text, replyNow, locale)) rules.push('contrast-dropped')
  const source = `${entry} ${replyNow}`
  if (groundingViolated(unsupportedContent(text, source, locale))
    || polarityFlipped(text, source, locale)
    || hypotheticalDropped(text, replyNow, locale)
    || timePurposeAdded(text, replyNow, locale)) {
    rules.push('ungrounded-content')
  }
  return rules
}

export const invalidTextRules = (
  text: string,
  replyNow: string,
  locale: SupportedLocale,
  entry = '',
): ReplyTextRule[] => [
  ...new Set([...hardTextRules(text, replyNow, locale, entry), ...lexicalFallbackRules(text, replyNow, locale, entry)]),
]
