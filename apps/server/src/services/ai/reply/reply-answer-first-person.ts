import type { SupportedLocale } from '@tides/translations'
import { FIRST_PERSON_TOKENS } from './reply-answer-lexicons'
import { foldText, tokensOf } from './reply-text-tools'

const QUOTED_SPAN = /«[^»]*»|“[^”]*”|"[^"]*"/gu
const PORTUGUESE_NOS_PRONOUN = /(?<![\p{L}])nós(?![\p{L}])/iu
const PORTUGUESE_ENCLITIC_NOS = /\p{L}+(?:ar|er|ir|or)-nos(?![\p{L}])/iu
const PORTUGUESE_VERB_ENDING = /^\p{L}{2,}(?:a|e|am|em|ou|eu|iu|ia|iam|ava|avam|z)$/u

const NOT_A_VERB_AFTER_NOS: ReadonlySet<string> = new Set(['que', 'quem', 'onde', 'quais', 'como', 'ate', 'se'])

const portugueseCliticNosBeforeVerb = (tokens: readonly string[]): boolean =>
  tokens.some((token, index) => {
    const next = tokens[index + 1]
    return token === 'nos' && next !== undefined && !NOT_A_VERB_AFTER_NOS.has(next) && PORTUGUESE_VERB_ENDING.test(next)
  })

export const speaksInFirstPerson = (text: string, locale: SupportedLocale): boolean => {
  const unquoted = text.replace(QUOTED_SPAN, ' ')
  const own = new Set([...FIRST_PERSON_TOKENS[locale]].map(foldText))
  const tokens = tokensOf(unquoted)
  if (tokens.some((token) => own.has(token))) return true
  if (locale !== 'pt-br') return false
  const normalized = unquoted.normalize('NFC')
  return (
    PORTUGUESE_NOS_PRONOUN.test(normalized) ||
    PORTUGUESE_ENCLITIC_NOS.test(normalized) ||
    portugueseCliticNosBeforeVerb(tokens)
  )
}
