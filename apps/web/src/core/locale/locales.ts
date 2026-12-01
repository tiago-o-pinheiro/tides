export const LOCALES = ['en', 'es', 'pt-br'] as const

export type Locale = (typeof LOCALES)[number]

export const DEFAULT_LOCALE: Locale = 'en'

export const HTML_LANG_BY_LOCALE: Record<Locale, string> = {
  en: 'en',
  es: 'es',
  'pt-br': 'pt-BR',
}

export const isLocale = (value: string): value is Locale =>
  (LOCALES as readonly string[]).includes(value)
