import { type SupportedLocale } from '@tides/translations'

const PERIOD_CLOSED_LOCALES: readonly SupportedLocale[] = ['es', 'pt-br']

export const quoteForLine = (quote: string, locale: SupportedLocale): string => {
  if (!PERIOD_CLOSED_LOCALES.includes(locale)) return quote
  if (!quote.endsWith('.') || quote.endsWith('..')) return quote
  return quote.slice(0, -1)
}
