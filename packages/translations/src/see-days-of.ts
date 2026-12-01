import { type SupportedLocale, translate } from './translator'

const CONTRACTIONS: Partial<Record<SupportedLocale, Record<string, string>>> = {
  es: { el: 'del' },
  'pt-br': { o: 'do', a: 'da', os: 'dos', as: 'das' },
}

const PLACEHOLDER = '\u0000'

const contractedWord = (locale: SupportedLocale, word: string): string | null => {
  const [article = '', ...rest] = word.split(' ')
  const contraction = CONTRACTIONS[locale]?.[article]
  if (!contraction || rest.length === 0) return null
  return [contraction, ...rest].join(' ')
}

export const seeDaysOf = (locale: SupportedLocale, word: string): string => {
  const [head = '', tail = ''] = translate(
    { id: 'day.label.see', replace: { word: PLACEHOLDER } },
    locale,
  ).split(PLACEHOLDER)
  const contracted = contractedWord(locale, word)
  if (!contracted || !head.endsWith(' de ')) return `${head}${word}${tail}`
  return `${head.slice(0, -3)}${contracted}${tail}`
}
