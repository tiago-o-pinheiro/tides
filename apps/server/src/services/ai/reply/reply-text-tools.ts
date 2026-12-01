import type { SupportedLocale } from '@tides/translations'
import { REPLY_LEXICONS, SPANISH_PART_FORMS } from './reply-lexicons'

export const foldText = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[’‘`´]/gu, "'")

export const tokensOf = (text: string): string[] =>
  foldText(text)
    .replace(/[^\p{L}\p{N}']+/gu, ' ')
    .replace(/(^|\s)'+|'+(?=\s|$)/gu, ' ')
    .split(' ')
    .filter((token) => token.length > 0)

export const paddedOf = (text: string): string => ` ${tokensOf(text).join(' ')} `

export const hasPhrase = (padded: string, phrase: string): boolean => padded.includes(` ${phrase} `)

const CLITIC_AFTER_VERB = /^(\p{L}*?(?:ar|er|ir|ando|iendo|endo|indo))(?:me|te|se|nos|os|lhe|lhes|le|les|lo|la|los|las)+$/u

export const contentStems = (token: string, locale: SupportedLocale): string[] => {
  const base = locale === 'en' ? null : CLITIC_AFTER_VERB.exec(token)?.[1]
  if (base !== undefined && base !== null && base.length >= 4) {
    return [...new Set([...contentStems(base, locale), token.slice(0, 5)])]
  }
  const { inflections, verbEndings } = REPLY_LEXICONS[locale]
  const irregular = inflections.find((group) => group.includes(token))
  if (irregular !== undefined) return [irregular[0]!.slice(0, 5)]
  const stems = [token.slice(0, 5)]
  const addRoot = (root: string): void => {
    if (root.length >= 3) stems.push(root.slice(0, 5))
  }
  for (const ending of verbEndings) {
    if (!token.endsWith(ending)) continue
    const root = token.slice(0, -ending.length)
    addRoot(root)
    if (locale === 'en') {
      if (ending === 'ied' || ending === 'ies') addRoot(`${root}y`)
      if (/([b-df-hj-np-tv-z])\1$/u.test(root)) addRoot(root.slice(0, -1))
    }
  }
  if (locale === 'en' && token.endsWith('e')) addRoot(token.slice(0, -1))
  return stems
}

export const isFunctionWord = (token: string, locale: SupportedLocale, nextToken?: string): boolean => {
  const { functionWords } = REPLY_LEXICONS[locale]
  if (functionWords.has(token)) return true
  if (locale === 'es' && nextToken === 'parte' && SPANISH_PART_FORMS.has(token)) return true
  if (locale === 'en') return false
  const withoutClitics = locale === 'es'
    ? token.replace(/(?:(?:me|te|se|nos|os|le|les)?(?:lo|la|los|las)|me|te|se|nos|os|le|les)$/u, '')
    : token.replace(/(?:me|te|se|nos|vos|lhe|lhes|lo|la|los|las)$/u, '')
  return /(?:ar|er|ir|ando|endo|indo|iendo)$/u.test(withoutClitics) && functionWords.has(withoutClitics)
}
