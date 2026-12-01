import type {
  NatalAngles,
  NatalChart,
  NatalPosition,
  PlanetKey,
  TransitAbsLongitudes,
  TransitSnapshot,
  Tier,
} from '@tides/astro'
import type { SelectorInput } from './types'

const ZODIAC_ORDER = [
  'Aries',
  'Taurus',
  'Gemini',
  'Cancer',
  'Leo',
  'Virgo',
  'Libra',
  'Scorpio',
  'Sagittarius',
  'Capricorn',
  'Aquarius',
  'Pisces',
] as const

export type SignName = (typeof ZODIAC_ORDER)[number]

export const lonFor = (sign: SignName, degreeInSign = 0): number => {
  const idx = ZODIAC_ORDER.indexOf(sign)
  return idx * 30 + degreeInSign
}

export const positionAt = (
  sign: SignName,
  degreeInSign = 0,
  house: number | null = null,
  uncertain = false,
): NatalPosition => ({ sign, degreeInSign, house, uncertain })

const oppositeOf = (sign: SignName): SignName =>
  ZODIAC_ORDER[(ZODIAC_ORDER.indexOf(sign) + 6) % 12]!

export const anglesAt = (
  ascSign: SignName,
  ascDeg = 0,
  mcSign: SignName = ZODIAC_ORDER[(ZODIAC_ORDER.indexOf(ascSign) + 9) % 12]!,
  mcDeg = 0,
): NatalAngles => ({
  asc: { sign: ascSign, degreeInSign: ascDeg },
  mc: { sign: mcSign, degreeInSign: mcDeg },
  dsc: { sign: oppositeOf(ascSign), degreeInSign: ascDeg },
  ic: { sign: oppositeOf(mcSign), degreeInSign: mcDeg },
})

export const buildChart = (overrides: {
  tier?: Tier
  housesReliable?: boolean
  cuspUncertainBodies?: PlanetKey[]
  chartIntegrity?: 'ok' | 'partial'
  positions?: Partial<Record<PlanetKey, NatalPosition>>
  angles?: NatalAngles | null
}): NatalChart => {
  const defaults: Record<PlanetKey, NatalPosition> = {
    sun: positionAt('Taurus', 5, 5),
    moon: positionAt('Cancer', 12, 7),
    mercury: positionAt('Gemini', 8, 6),
    venus: positionAt('Aries', 20, 4),
    mars: positionAt('Leo', 15, 8),
    jupiter: positionAt('Capricorn', 3, 1),
    saturn: positionAt('Virgo', 22, 10),
    uranus: positionAt('Pisces', 10, 11),
    neptune: positionAt('Aquarius', 18, 12),
    pluto: positionAt('Scorpio', 2, 3),
  }
  const merged = { ...defaults, ...(overrides.positions ?? {}) }
  return {
    positions: merged,
    angles:
      overrides.angles === undefined
        ? anglesAt('Sagittarius', 10)
        : overrides.angles,
    moonPhase: { phase: 'full', illumination: 1, age: 14.7, waxing: false },
    housesReliable: overrides.housesReliable ?? true,
    tier: overrides.tier ?? 'full',
    cuspUncertainBodies: overrides.cuspUncertainBodies ?? [],
    chartIntegrity: overrides.chartIntegrity ?? 'ok',
  }
}

export const buildSnapshot = (
  positions: Partial<Record<PlanetKey, { sign: SignName; degree: number }>>,
): TransitSnapshot => {
  const defaults: Record<PlanetKey, { sign: SignName; degree: number }> = {
    sun: { sign: 'Aries', degree: 5 },
    moon: { sign: 'Aries', degree: 5 },
    mercury: { sign: 'Aries', degree: 5 },
    venus: { sign: 'Aries', degree: 5 },
    mars: { sign: 'Aries', degree: 5 },
    jupiter: { sign: 'Aries', degree: 5 },
    saturn: { sign: 'Aries', degree: 5 },
    uranus: { sign: 'Aries', degree: 5 },
    neptune: { sign: 'Aries', degree: 5 },
    pluto: { sign: 'Aries', degree: 5 },
  }
  const merged = { ...defaults, ...positions }
  return {
    capturedAt: new Date('2026-04-15T12:00:00Z').toISOString(),
    positions: merged,
  }
}

export const buildLongitudes = (
  positions: Partial<Record<PlanetKey, { sign: SignName; degree: number }>>,
): TransitAbsLongitudes => {
  const out: Partial<Record<PlanetKey, number>> = {}
  for (const key of Object.keys(positions) as PlanetKey[]) {
    const p = positions[key]
    if (!p) continue
    out[key] = lonFor(p.sign, p.degree)
  }
  return out
}

export const buildInput = (args: {
  sky: Partial<Record<PlanetKey, { sign: SignName; degree: number }>>
  chart?: NatalChart | null
  lang?: SelectorInput['lang']
  tier?: SelectorInput['tier']
  now?: Date
  natalHouseCusps?: number[]
  nextDayShift?: number
  lunation?: SelectorInput['lunation']
  mercuryStation?: SelectorInput['mercuryStation']
  mercuryCycleAnchor?: SelectorInput['mercuryCycleAnchor']
  recentSurfaces?: SelectorInput['recentSurfaces']
  skyLat?: number | null
  skyLng?: number | null
  civilDayKey?: string
}): SelectorInput => {
  const sky = buildSnapshot(args.sky)
  const positions = sky.positions as Record<
    PlanetKey,
    { sign: SignName; degree: number }
  >
  const transitAbsLongitudes = buildLongitudes(positions)
  const shift = args.nextDayShift ?? 0.5
  const nextDayTransits: TransitAbsLongitudes = {}
  for (const key of Object.keys(transitAbsLongitudes) as PlanetKey[]) {
    const lon = transitAbsLongitudes[key]
    if (typeof lon === 'number') nextDayTransits[key] = (lon + shift) % 360
  }
  const now = args.now ?? new Date('2026-04-15T12:00:00Z')
  const civilDayKey = args.civilDayKey ?? now.toISOString().slice(0, 10)
  const input: SelectorInput = {
    chart: args.chart === undefined ? buildChart({}) : args.chart,
    sky,
    transitAbsLongitudes,
    nextDayTransits,
    lang: args.lang ?? 'en',
    tier: args.tier ?? 'full',
    now,
    civilDayKey,
  }
  if (args.natalHouseCusps !== undefined) {
    input.natalHouseCusps = args.natalHouseCusps
  }
  if (args.lunation !== undefined) input.lunation = args.lunation
  if (args.mercuryStation !== undefined) input.mercuryStation = args.mercuryStation
  if (args.mercuryCycleAnchor !== undefined) {
    input.mercuryCycleAnchor = args.mercuryCycleAnchor
  }
  if (args.recentSurfaces !== undefined) {
    input.recentSurfaces = args.recentSurfaces
  }
  if (args.skyLat !== undefined) input.skyLat = args.skyLat
  if (args.skyLng !== undefined) input.skyLng = args.skyLng
  return input
}
