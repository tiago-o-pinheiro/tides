import { DEFAULT_LOCALE, isLocale, type Locale } from './locales'

const LOCALE_BY_PRIMARY_SUBTAG: Record<string, Locale> = {
  en: 'en',
  es: 'es',
  // Compatibility for browsers whose persisted/device language is Catalan.
  ca: 'es',
  pt: 'pt-br',
}

type WeightedLanguageTag = {
  tag: string
  quality: number
}

const parseWeightedTag = (entry: string): WeightedLanguageTag | null => {
  const [rawTag, ...parameters] = entry.trim().split(';')
  const tag = rawTag?.trim().toLowerCase()
  if (!tag) return null

  const qualityParameter = parameters
    .map((parameter) => parameter.trim())
    .find((parameter) => parameter.startsWith('q='))
  const quality = qualityParameter ? Number.parseFloat(qualityParameter.slice(2)) : 1

  return { tag, quality: Number.isFinite(quality) ? quality : 0 }
}

const parseAcceptLanguage = (header: string): WeightedLanguageTag[] =>
  header
    .split(',')
    .map(parseWeightedTag)
    .filter((weighted): weighted is WeightedLanguageTag => weighted !== null && weighted.quality > 0)
    .sort((left, right) => right.quality - left.quality)

export const negotiateLocale = (acceptLanguageHeader: string | null | undefined): Locale => {
  if (!acceptLanguageHeader) return DEFAULT_LOCALE

  for (const { tag } of parseAcceptLanguage(acceptLanguageHeader)) {
    if (isLocale(tag)) return tag

    const primarySubtag = tag.split('-')[0] ?? ''
    const matched = LOCALE_BY_PRIMARY_SUBTAG[primarySubtag]
    if (matched) return matched
  }

  return DEFAULT_LOCALE
}
