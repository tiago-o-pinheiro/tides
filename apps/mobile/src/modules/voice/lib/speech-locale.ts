import { type VoiceLocale } from '@tides/models'
import { type SupportedLocale } from '@tides/translations'

const SERVER_LOCALES: Record<SupportedLocale, VoiceLocale> = {
  en: 'en',
  es: 'es',
  'pt-br': 'pt-BR',
}

export const serverLocaleFor = (locale: SupportedLocale): VoiceLocale => SERVER_LOCALES[locale]
