import { SUPPORTED_LOCALES, type SupportedLocale } from '@tides/translations'

export const SITE_ORIGIN = 'https://tidesjournal.app'

const FALLBACK_SITE_LOCALE: SupportedLocale = 'en'

const isSiteLocale = (value: string): value is SupportedLocale =>
  (SUPPORTED_LOCALES as readonly string[]).includes(value)

const siteLocale = (locale: string | null | undefined): SupportedLocale =>
  typeof locale === 'string' && isSiteLocale(locale)
    ? locale
    : FALLBACK_SITE_LOCALE

export const privacyUrl = (locale?: string | null): string =>
  `${SITE_ORIGIN}/${siteLocale(locale)}/privacy`

export const termsUrl = (locale?: string | null): string =>
  `${SITE_ORIGIN}/${siteLocale(locale)}/terms`
