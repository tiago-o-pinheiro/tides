import type { SupportedLocale } from '@tides/translations'
import { entryLanguageOf, functionWordHits } from '../reading/reading-language'

export const replyIsInAnotherLanguage = (replyNow: string, locale: SupportedLocale): boolean => {
  const language = entryLanguageOf(replyNow)
  if (language !== null) return language !== locale
  const hits = functionWordHits(replyNow, new Set())
  const sharesLocaleWords = hits[locale] > 0
  const hasOtherWords = Object.entries(hits).some(([other, count]) => other !== locale && count > 0)
  return !sharesLocaleWords && hasOtherWords
}
