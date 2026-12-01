import type { InsightItem as PrismaInsightItem } from '@prisma/client'
import { Models } from '@tides/models'
import {
  type EncodedContext,
  type HoroscopeLunation,
  type HoroscopeTransit,
} from './_encoded-context.types'

const { booleanField, literalField, natalTargetField, numberField, stringField, ECO_COPY_TIERS } =
  Models

const horoscopeTransitField = (value: unknown): HoroscopeTransit | undefined => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return undefined
  const obj = value as Record<string, unknown>
  const transitPlanet = stringField(obj, 'transitPlanet')
  const natalTarget = natalTargetField(obj, 'natalTarget')
  const aspectType = stringField(obj, 'aspectType')
  const phase = stringField(obj, 'phase')
  const peaksThisWeek = booleanField(obj, 'peaksThisWeek')
  const tightness = numberField(obj, 'tightness')
  const themeToken = stringField(obj, 'themeToken')
  if (
    transitPlanet === undefined ||
    natalTarget === undefined ||
    aspectType === undefined ||
    phase === undefined ||
    peaksThisWeek === undefined ||
    tightness === undefined ||
    themeToken === undefined
  ) {
    return undefined
  }
  const exactDate = stringField(obj, 'exactDate')
  const house = numberField(obj, 'house')
  return {
    transitPlanet,
    natalTarget,
    aspectType,
    phase,
    peaksThisWeek,
    exactDate: exactDate ?? null,
    tightness,
    ...(house !== undefined ? { house } : {}),
    themeToken,
  }
}

const horoscopeLunationField = (value: unknown): HoroscopeLunation | undefined => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return undefined
  const obj = value as Record<string, unknown>
  const kind = stringField(obj, 'kind')
  const isEclipse = booleanField(obj, 'isEclipse')
  const sign = stringField(obj, 'sign')
  const exactDate = stringField(obj, 'exactDate')
  const isHeadline = booleanField(obj, 'isHeadline')
  if (
    kind === undefined ||
    isEclipse === undefined ||
    sign === undefined ||
    exactDate === undefined ||
    isHeadline === undefined
  ) {
    return undefined
  }
  const hitsRaw = obj['hitsNatal']
  let hitsNatal: HoroscopeLunation['hitsNatal']
  if (hitsRaw && typeof hitsRaw === 'object' && !Array.isArray(hitsRaw)) {
    const h = hitsRaw as Record<string, unknown>
    const target = stringField(h, 'target')
    const orb = numberField(h, 'orb')
    if (target !== undefined && orb !== undefined) hitsNatal = { target, orb }
  }
  return {
    kind,
    isEclipse,
    sign,
    exactDate,
    isHeadline,
    ...(hitsNatal !== undefined ? { hitsNatal } : {}),
  }
}

export const safeHoroscopeContext = (
  raw: PrismaInsightItem['contextJson'],
): EncodedContext | undefined => {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined
  const obj = raw as Record<string, unknown>
  const tier = literalField(obj, 'tier', ECO_COPY_TIERS)
  const weekStart = stringField(obj, 'weekStart')
  const weekEnd = stringField(obj, 'weekEnd')

  let sunSeason: { sign: string } | undefined
  const sunRaw = obj['sunSeason']
  if (sunRaw && typeof sunRaw === 'object' && !Array.isArray(sunRaw)) {
    const sign = stringField(sunRaw as Record<string, unknown>, 'sign')
    if (sign !== undefined) sunSeason = { sign }
  }

  const transitsRaw = obj['transits']
  const transits = Array.isArray(transitsRaw)
    ? transitsRaw
        .map(horoscopeTransitField)
        .filter((t): t is HoroscopeTransit => t !== undefined)
    : undefined

  const lunation = horoscopeLunationField(obj['lunation'])

  let mercuryStation: { phase: string } | undefined
  const mercuryRaw = obj['mercuryStation']
  if (mercuryRaw && typeof mercuryRaw === 'object' && !Array.isArray(mercuryRaw)) {
    const phase = stringField(mercuryRaw as Record<string, unknown>, 'phase')
    if (phase !== undefined) mercuryStation = { phase }
  }

  const summary: EncodedContext = {
    ...(tier !== undefined ? { tier } : {}),
    ...(weekStart !== undefined ? { weekStart } : {}),
    ...(weekEnd !== undefined ? { weekEnd } : {}),
    ...(sunSeason !== undefined ? { sunSeason } : {}),
    ...(transits !== undefined ? { transits } : {}),
    ...(lunation !== undefined ? { lunation } : {}),
    ...(mercuryStation !== undefined ? { mercuryStation } : {}),
  }
  return Object.keys(summary).length > 0 ? summary : undefined
}
