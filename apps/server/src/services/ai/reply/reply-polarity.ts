import type { SupportedLocale } from '@tides/translations'
import { groundingKeys, SEGMENT_BREAK } from './reply-grounding'
import { REPLY_LEXICONS } from './reply-lexicons'
import { isFunctionWord, tokensOf } from './reply-text-tools'

const NEGATORS: Record<SupportedLocale, ReadonlySet<string>> = {
  es: new Set(['no', 'ni', 'nunca', 'jamas', 'tampoco', 'sin', 'vez', 'ninguno', 'ninguna']),
  'pt-br': new Set(['nao', 'nem', 'nunca', 'jamais', 'sem', 'vez', 'nenhum', 'nenhuma']),
  en: new Set(['no', 'not', 'never', 'cannot', 'without', 'neither', 'nor', 'nobody', 'instead', 'rather']),
}
const NEGATION_REACH = 3
const QUESTION_WORDS: ReadonlySet<string> = new Set(['donde', 'onde', 'como', 'cuando', 'quando', 'cual', 'qual', 'where', 'how', 'when', 'what', 'why', 'who'])

const isNegator = (token: string, locale: SupportedLocale): boolean =>
  NEGATORS[locale].has(token) || (locale === 'en' && token.endsWith("n't"))

const polaritiesOf = (text: string, locale: SupportedLocale): Map<string, Set<boolean>> => {
  const polarities = new Map<string, Set<boolean>>()
  const { linkingWords } = REPLY_LEXICONS[locale]
  for (const segment of text.split(SEGMENT_BREAK)) {
    const tokens = tokensOf(segment)
    const isContent = (index: number): boolean =>
      !isFunctionWord(tokens[index]!, locale, tokens[index + 1]) && !linkingWords.has(tokens[index]!) && !isNegator(tokens[index]!, locale)
    const negated = new Set<number>()
    tokens.forEach((token, index) => {
      if (!isNegator(token, locale)) return
      for (let reach = index + 1; reach <= Math.min(tokens.length - 1, index + NEGATION_REACH); reach += 1) {
        if (QUESTION_WORDS.has(tokens[reach]!)) return
        if (isContent(reach)) {
          negated.add(reach)
          return
        }
      }
    })
    tokens.forEach((token, index) => {
      if (!isContent(index)) return
      for (const key of groundingKeys(token, locale)) {
        const seen = polarities.get(key) ?? new Set<boolean>()
        seen.add(negated.has(index))
        polarities.set(key, seen)
      }
    })
  }
  return polarities
}

export const flippedPolarityKeys = (text: string, source: string, locale: SupportedLocale): string[] => {
  const held = polaritiesOf(source, locale)
  return [...polaritiesOf(text, locale)].flatMap(([key, shown]) => {
    const supplied = held.get(key)
    return supplied !== undefined && [...shown].some((negated) => !supplied.has(negated)) ? [key] : []
  })
}

export const polarityFlipped = (text: string, source: string, locale: SupportedLocale): boolean =>
  flippedPolarityKeys(text, source, locale).length > 0
