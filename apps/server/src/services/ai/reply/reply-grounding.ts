import type { SupportedLocale } from '@tides/translations'
import { REPLY_LEXICONS } from './reply-lexicons'
import { META_STEMS, numberWordsAnyLanguage, numberWordsFor, RELATIONAL_STEMS } from './reply-relational-stems'
import { equivalenceKeys, isFrequencyWord, isNeutralFrameWord } from './reply-equivalents'
import { contentStems, foldText, isFunctionWord, tokensOf } from './reply-text-tools'

export const RELATIONAL_TOKENS_MAX = 2
export const FACTUAL_TOKENS_MAX = 0

export type UnsupportedContent = {
  numbers: string[]
  names: string[]
  relational: string[]
  factual: string[]
  meta: string[]
}

type Quantity = { key: string; unit: readonly string[] }

const STARTS_WITH_DIGIT = /\p{N}/u
const NAME_TOKEN = /(?<![\p{L}\p{N}'’-])\p{Lu}[\p{L}'’-]*/gu
const SENTENCE_OPENER = /(?:^|[.!?…¿¡:"“«(\n])\s*$/u
const POSSESSIVE = /['’]s$/u

export const SEGMENT_BREAK = /[.!?…;:,\n]+/u

const quantitiesIn = (
  text: string,
  locale: SupportedLocale,
  words: Readonly<Record<string, number>>,
): Quantity[] => text.split(SEGMENT_BREAK).flatMap((segment) => segmentQuantities(segment, locale, words))

const segmentQuantities = (
  text: string,
  locale: SupportedLocale,
  words: Readonly<Record<string, number>>,
): Quantity[] => {
  const tokens = tokensOf(text)
  return tokens.flatMap((token, index) => {
    const value = words[token]
    const key = value !== undefined ? String(value) : STARTS_WITH_DIGIT.test(token) ? token.replace(/^0+(?=\d)/u, '') : null
    if (key === null) return []
    const next = tokens[index + 1]
    const unitIsWord =
      next !== undefined &&
      !STARTS_WITH_DIGIT.test(next) &&
      words[next] === undefined &&
      !isFunctionWord(next, locale, tokens[index + 2])
    return [{ key, unit: unitIsWord ? contentStems(next, locale) : [] }]
  })
}

const quantityHolds = (quantity: Quantity, source: readonly Quantity[]): boolean =>
  source.some(
    (held) =>
      held.key === quantity.key &&
      (quantity.unit.length === 0 || held.unit.length === 0 || quantity.unit.some((stem) => held.unit.includes(stem))),
  )

export const groundingKeys = (token: string, locale: SupportedLocale): string[] => [
  ...contentStems(token, locale),
  ...equivalenceKeys(token, locale),
]

const isNumberToken = (token: string, words: Readonly<Record<string, number>>): boolean =>
  STARTS_WITH_DIGIT.test(token) || words[token] !== undefined

const isRelational = (token: string, locale: SupportedLocale): boolean =>
  contentStems(token, locale).some((stem) => RELATIONAL_STEMS[locale].has(stem))

const isMeta = (token: string, locale: SupportedLocale): boolean =>
  contentStems(token, locale).some((stem) => META_STEMS[locale].has(stem))

const unsupportedNames = (text: string, source: string): string[] => {
  const sourceTokens = new Set(tokensOf(source).flatMap((token) => [token, token.replace(POSSESSIVE, '')]))
  const normalized = text.normalize('NFC')
  return [...normalized.matchAll(NAME_TOKEN)].flatMap((match) => {
    const name = match[0]
    if (name === 'I' || SENTENCE_OPENER.test(normalized.slice(0, match.index))) return []
    const identity = foldText(name.replace(POSSESSIVE, ''))
    const singular = identity.length >= 5 && identity.endsWith('s') ? identity.slice(0, -1) : identity
    return sourceTokens.has(identity) || sourceTokens.has(singular) ? [] : [name]
  })
}

export const unsupportedContent = (
  text: string,
  source: string,
  locale: SupportedLocale,
): UnsupportedContent => {
  const { linkingWords } = REPLY_LEXICONS[locale]
  const textNumberWords = numberWordsFor(locale)
  const sourceTokens = tokensOf(source)
  const sourceStems = new Set(sourceTokens.flatMap((token) => groundingKeys(token, locale)))
  const sourceQuantities = quantitiesIn(source, locale, numberWordsAnyLanguage(locale))

  const numbers = quantitiesIn(text, locale, textNumberWords)
    .filter((quantity) => !quantityHolds(quantity, sourceQuantities))
    .map((quantity) => quantity.key)

  const textTokens = tokensOf(text)
  const unmatchedIndexes = textTokens.flatMap((token, index) => {
    if (isNumberToken(token, textNumberWords)) return []
    const exempt = isFunctionWord(token, locale, textTokens[index + 1]) || linkingWords.has(token) || isNeutralFrameWord(token, locale)
    if (exempt && !isFrequencyWord(token, locale)) return []
    return groundingKeys(token, locale).some((key) => sourceStems.has(key)) ? [] : [index]
  })
  const unmatched = unmatchedIndexes.map((index) => textTokens[index]!)
  const factualIndexes = unmatchedIndexes.filter((index) => {
    const token = textTokens[index]!
    return !isRelational(token, locale) || isMeta(token, locale)
  })

  return {
    numbers,
    names: unsupportedNames(text, source),
    relational: unmatched.filter((token) => isRelational(token, locale) && !isMeta(token, locale)),
    factual: factualIndexes.map((index) => textTokens[index]!),
    meta: unmatched.filter((token) => isMeta(token, locale)),
  }
}

export type GroundingBudget = {
  relationalMax?: number
}

export const groundingViolated = (unsupported: UnsupportedContent, budget: GroundingBudget = {}): boolean =>
  unsupported.numbers.length > 0 ||
  unsupported.names.length > 0 ||
  unsupported.meta.length > 0 ||
  unsupported.factual.length > FACTUAL_TOKENS_MAX ||
  unsupported.relational.length > (budget.relationalMax ?? RELATIONAL_TOKENS_MAX)

export const ungroundedWordsIn = (text: string, source: string, locale: SupportedLocale): string[] => {
  const { numbers, relational, factual } = unsupportedContent(text, source, locale)
  return [...numbers, ...relational, ...factual]
}
