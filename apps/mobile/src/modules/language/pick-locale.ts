
import { getLocales } from 'expo-localization'
import { type SupportedLocale } from '@tides/translations'

export const pickLocale = (): SupportedLocale => {
  const locales = getLocales()
  const top = locales[0]
  if (!top) return 'en'

  const language = (top.languageCode ?? '').toLowerCase()
  const region = (top.regionCode ?? '').toUpperCase()

  if (language === 'pt') {
    return 'pt-br'
  }
  if (language === 'es') return 'es'
  if (language === 'ca') return 'es'
  if (language === 'en') return 'en'

  if (region === 'BR') return 'pt-br'

  return 'en'
}
