import { localDayKeyOf } from '@tides/astro'
import type { SupportedLocale, TranslationKey } from '@tides/translations'
import type { AspectGlyph, PlanetGlyph, SignGlyph } from '@tides/ui'
import type { TranslateFn } from '../../language'

export const PLANET_NAMES: readonly PlanetGlyph[] = [
  'sun',
  'moon',
  'mercury',
  'venus',
  'mars',
  'jupiter',
  'saturn',
  'uranus',
  'neptune',
  'pluto',
] as const

export const SIGN_NAMES: readonly SignGlyph[] = [
  'aries',
  'taurus',
  'gemini',
  'cancer',
  'leo',
  'virgo',
  'libra',
  'scorpio',
  'sagittarius',
  'capricorn',
  'aquarius',
  'pisces',
] as const

export const ASPECT_NAMES: readonly AspectGlyph[] = [
  'conjunction',
  'opposition',
  'trine',
  'square',
  'sextile',
] as const

const PLANET_TRANSLATION_KEY: Record<PlanetGlyph, TranslationKey> = {
  sun: 'astro.planet.sun',
  moon: 'astro.planet.moon',
  mercury: 'astro.planet.mercury',
  venus: 'astro.planet.venus',
  mars: 'astro.planet.mars',
  jupiter: 'astro.planet.jupiter',
  saturn: 'astro.planet.saturn',
  uranus: 'astro.planet.uranus',
  neptune: 'astro.planet.neptune',
  pluto: 'astro.planet.pluto',
} as const

const SIGN_TRANSLATION_KEY: Record<SignGlyph, TranslationKey> = {
  aries: 'astro.sign.aries',
  taurus: 'astro.sign.taurus',
  gemini: 'astro.sign.gemini',
  cancer: 'astro.sign.cancer',
  leo: 'astro.sign.leo',
  virgo: 'astro.sign.virgo',
  libra: 'astro.sign.libra',
  scorpio: 'astro.sign.scorpio',
  sagittarius: 'astro.sign.sagittarius',
  capricorn: 'astro.sign.capricorn',
  aquarius: 'astro.sign.aquarius',
  pisces: 'astro.sign.pisces',
} as const

const ASPECT_TRANSLATION_KEY: Record<AspectGlyph, TranslationKey> = {
  conjunction: 'astro.aspect.conjunction',
  opposition: 'astro.aspect.opposition',
  trine: 'astro.aspect.trine',
  square: 'astro.aspect.square',
  sextile: 'astro.aspect.sextile',
}

export const LOCALE_BCP47: Record<SupportedLocale, string> = {
  en: 'en-US',
  es: 'es-ES',
  'pt-br': 'pt-BR',
}

export const asString = (value: unknown): string | null =>
  typeof value === 'string' && value.length > 0 ? value : null

export const isPlanetGlyph = (value: string): value is PlanetGlyph =>
  (PLANET_NAMES as readonly string[]).includes(value)

export const isSignGlyph = (value: string): value is SignGlyph =>
  (SIGN_NAMES as readonly string[]).includes(value)

export const isAspectGlyph = (value: string): value is AspectGlyph =>
  (ASPECT_NAMES as readonly string[]).includes(value)

export const readPlanet = (raw: unknown): PlanetGlyph | null => {
  const s = asString(raw)
  return s !== null && isPlanetGlyph(s) ? s : null
}

export const readSign = (raw: unknown): SignGlyph | null => {
  const s = asString(raw)
  return s !== null && isSignGlyph(s) ? s : null
}

export const readAspect = (raw: unknown): AspectGlyph | null => {
  const s = asString(raw)
  return s !== null && isAspectGlyph(s) ? s : null
}

export const readNatalTargetPlanet = (raw: unknown): PlanetGlyph | null => {
  if (!raw || typeof raw !== 'object') return null
  const target = raw as { kind?: unknown; key?: unknown }
  if (target.kind !== 'planet') return null
  return readPlanet(target.key)
}

export const planetName = (planet: PlanetGlyph, t: TranslateFn): string =>
  t(PLANET_TRANSLATION_KEY[planet])

export const signName = (sign: SignGlyph, t: TranslateFn): string =>
  t(SIGN_TRANSLATION_KEY[sign])

export const aspectName = (aspect: AspectGlyph, t: TranslateFn): string =>
  t(ASPECT_TRANSLATION_KEY[aspect])

export const parseIso = (value: unknown): Date | null => {
  if (typeof value !== 'string' || value.length === 0) return null
  const ms = Date.parse(value)
  if (Number.isNaN(ms)) return null
  return new Date(ms)
}

export const deviceTimeZone = (): string =>
  Intl.DateTimeFormat().resolvedOptions().timeZone

export const civilDaySliceIn = (date: Date, timeZone: string): string =>
  localDayKeyOf(date, timeZone)

const sameCivilMonthIn = (a: Date, b: Date, timeZone: string): boolean =>
  civilDaySliceIn(a, timeZone).slice(0, 7) === civilDaySliceIn(b, timeZone).slice(0, 7)

export const formatDayMonthIn = (
  date: Date,
  locale: SupportedLocale,
  timeZone: string,
): string => {
  const tag = LOCALE_BCP47[locale]
  return new Intl.DateTimeFormat(tag, {
    month: 'short',
    day: 'numeric',
    timeZone,
  }).format(date)
}

export const formatDayMonth = (date: Date, locale: SupportedLocale): string =>
  formatDayMonthIn(date, locale, deviceTimeZone())

/**
 * `day: '2-digit', month: '2-digit'` lets `Intl` pick the locale's own
 * field order — es/pt-br render `20/08`, en renders `08/20` — rather
 * than hardcoding `dd/MM`, which would be wrong for English
 * (echoes-hero-moon-and-stations-ruling.md follow-up,
 * 2026-09-03). `formatDayMonth` above is untouched — it is shared by many
 * surfaces; this is a new, narrow formatter for the hero's station marks
 * only.
 */
export const formatDayMonthNumericIn = (
  date: Date,
  locale: SupportedLocale,
  timeZone: string,
): string => {
  const tag = LOCALE_BCP47[locale]
  return new Intl.DateTimeFormat(tag, {
    day: '2-digit',
    month: '2-digit',
    timeZone,
  }).format(date)
}

export const formatDayMonthNumeric = (date: Date, locale: SupportedLocale): string =>
  formatDayMonthNumericIn(date, locale, deviceTimeZone())

export const formatDayOnlyIn = (
  date: Date,
  locale: SupportedLocale,
  timeZone: string,
): string => {
  const tag = LOCALE_BCP47[locale]
  return new Intl.DateTimeFormat(tag, {
    day: 'numeric',
    timeZone,
  }).format(date)
}

export const formatDayOnly = (date: Date, locale: SupportedLocale): string =>
  formatDayOnlyIn(date, locale, deviceTimeZone())

const RANGE_SEPARATOR = ' – '

export const formatWindowIn = (
  start: Date,
  end: Date,
  locale: SupportedLocale,
  timeZone: string,
): string => {
  if (sameCivilMonthIn(start, end, timeZone)) {
    return `${formatDayMonthIn(start, locale, timeZone)}${RANGE_SEPARATOR}${formatDayOnlyIn(end, locale, timeZone)}`
  }
  return `${formatDayMonthIn(start, locale, timeZone)}${RANGE_SEPARATOR}${formatDayMonthIn(end, locale, timeZone)}`
}

export const formatWindow = (
  start: Date,
  end: Date,
  locale: SupportedLocale,
): string => formatWindowIn(start, end, locale, deviceTimeZone())

export const composeDateLineIn = (
  contextJson: unknown,
  locale: SupportedLocale,
  t: TranslateFn,
  timeZone: string,
): string | null => {
  if (!contextJson || typeof contextJson !== 'object') return null
  const ctx = contextJson as {
    windowStart?: unknown
    windowEnd?: unknown
    exactAt?: unknown
  }
  const start = parseIso(ctx.windowStart)
  const end = parseIso(ctx.windowEnd)
  const exact = parseIso(ctx.exactAt)

  if (start !== null && end !== null && exact !== null) {
    if (civilDaySliceIn(start, timeZone) !== civilDaySliceIn(end, timeZone)) {
      const windowText = formatWindowIn(start, end, locale, timeZone)
      const closestText = t('notice.frame.closest', {
        date: formatDayMonthIn(exact, locale, timeZone),
      })
      return `${windowText}. ${closestText}`
    }
    return formatDayMonthIn(exact, locale, timeZone)
  }

  if (start !== null && end !== null) {
    if (civilDaySliceIn(start, timeZone) === civilDaySliceIn(end, timeZone)) {
      return formatDayMonthIn(start, locale, timeZone)
    }
    return formatWindowIn(start, end, locale, timeZone)
  }

  if (exact !== null) {
    return formatDayMonthIn(exact, locale, timeZone)
  }

  return null
}

export const composeDateLine = (
  contextJson: unknown,
  locale: SupportedLocale,
  t: TranslateFn,
): string | null => composeDateLineIn(contextJson, locale, t, deviceTimeZone())
