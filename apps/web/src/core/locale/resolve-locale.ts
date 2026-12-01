import { DEFAULT_LOCALE, isLocale, type Locale } from './locales'

export const resolveLocale = (value: string | undefined): Locale =>
  value !== undefined && isLocale(value) ? value : DEFAULT_LOCALE
