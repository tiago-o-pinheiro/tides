import type { Models } from '@tides/models'
import type { SupportedLocale } from '@tides/translations'
import type { TranslateFn } from '../../language'
import {
  composeDateLineIn,
  formatWindowIn,
  parseIso,
  readAspect,
  readNatalTargetPlanet,
  readPlanet,
} from './sky-glyph-format'

export type HoroscopeSigil = {
  dateLine: string | null
}

const readObject = (raw: unknown): Record<string, unknown> | null =>
  raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : null

export const formatWeekRange = (
  startIso: unknown,
  endIso: unknown,
  locale: SupportedLocale,
  timeZone: string,
): string | null => {
  const start = parseIso(startIso)
  const end = parseIso(endIso)
  if (start === null || end === null) return null
  return formatWindowIn(start, end, locale, timeZone)
}

const lunationSigil = (
  lunation: Record<string, unknown>,
  locale: SupportedLocale,
  t: TranslateFn,
  timeZone: string,
): HoroscopeSigil => ({
  dateLine: composeDateLineIn({ exactAt: lunation.exactDate }, locale, t, timeZone),
})

const transitSigil = (
  transit: Record<string, unknown>,
  weekStart: unknown,
  weekEnd: unknown,
  locale: SupportedLocale,
  t: TranslateFn,
  timeZone: string,
): HoroscopeSigil | null => {
  const hasRecognisableBody =
    readPlanet(transit.transitPlanet) !== null ||
    readAspect(transit.aspectType) !== null ||
    readNatalTargetPlanet(transit.natalTarget) !== null
  if (!hasRecognisableBody) return null
  const exact = parseIso(transit.exactDate)
  const dateLine =
    exact !== null
      ? composeDateLineIn({ exactAt: transit.exactDate }, locale, t, timeZone)
      : composeDateLineIn({ windowStart: weekStart, windowEnd: weekEnd }, locale, t, timeZone)
  return { dateLine }
}

const sunSeasonSigil = (
  weekStart: unknown,
  weekEnd: unknown,
  locale: SupportedLocale,
  t: TranslateFn,
  timeZone: string,
): HoroscopeSigil => ({
  dateLine: composeDateLineIn({ windowStart: weekStart, windowEnd: weekEnd }, locale, t, timeZone),
})

export const deriveHoroscopeSigil = (
  insight: Models.InsightItem,
  locale: SupportedLocale,
  t: TranslateFn,
  timeZone: string,
): HoroscopeSigil | null => {
  const ctx = readObject(insight.contextJson) ?? {}
  const lunation = readObject(ctx.lunation)
  const transits = Array.isArray(ctx.transits) ? ctx.transits : []
  const sunSeason = readObject(ctx.sunSeason)
  const { weekStart, weekEnd } = ctx

  if (lunation !== null && lunation.isHeadline === true) {
    return lunationSigil(lunation, locale, t, timeZone)
  }

  const firstTransit = readObject(transits[0])
  if (firstTransit !== null) {
    const sigil = transitSigil(firstTransit, weekStart, weekEnd, locale, t, timeZone)
    if (sigil !== null) return sigil
  }

  if (lunation !== null) {
    return lunationSigil(lunation, locale, t, timeZone)
  }

  if (sunSeason !== null) {
    return sunSeasonSigil(weekStart, weekEnd, locale, t, timeZone)
  }

  return null
}
