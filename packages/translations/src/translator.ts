import { translations as en } from './en'
import { translations as es } from './es'
import { translations as ptBr } from './pt-br'
import {
  type Interpolation,
  type Translation,
  type TranslationKey,
} from './translation.types'

export const SUPPORTED_LOCALES = ['en', 'es', 'pt-br'] as const
export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number]

export const isSupportedLocale = (value: string): value is SupportedLocale =>
  (SUPPORTED_LOCALES as readonly string[]).includes(value)

export const dictionaries: Record<SupportedLocale, Record<TranslationKey, string>> = {
  en,
  es,
  'pt-br': ptBr,
}

export const normalizeLocale = (
  value: unknown,
  fallback: SupportedLocale = 'en',
): SupportedLocale => {
  if (typeof value !== 'string') return fallback
  const locale = value.trim().toLowerCase()
  if (locale === 'ca' || locale.startsWith('ca-')) return 'es'
  return isSupportedLocale(locale) ? locale : fallback
}

const interpolate = (text: string, replace: Interpolation | null = {}): string => {
  return text.replaceAll(/\${([^${}]*)}/g, (placeholder, key: string) => {
    return replace?.[key] ?? placeholder
  })
}

export const translate = (
  translation: Translation,
  locale: SupportedLocale,
): string => {
  const dictionary = dictionaries[locale] ?? en
  const text = dictionary[translation.id]
  return interpolate(text, translation.replace ?? null)
}
