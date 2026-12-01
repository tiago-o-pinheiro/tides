import { areHouseCuspsMonotonic } from './are-house-cusps-monotonic'

export type PhaseName =
  | 'new'
  | 'waxingCrescent'
  | 'firstQuarter'
  | 'waxingGibbous'
  | 'full'
  | 'waningGibbous'
  | 'thirdQuarter'
  | 'waningCrescent'

export type TimeOfDay = 'morning' | 'noon' | 'evening' | 'night'

export type SkySnapshot = {
  moonPhase: {
    phase: PhaseName
    illumination: number
    age: number
    waxing: boolean
  }
  sun: { sign?: string }
  moon: { sign?: string; lon?: number }
  degraded?: boolean
}

export type PlanetKey =
  | 'sun'
  | 'moon'
  | 'mercury'
  | 'venus'
  | 'mars'
  | 'jupiter'
  | 'saturn'
  | 'uranus'
  | 'neptune'
  | 'pluto'

export type Tier = 'full' | 'half' | 'minimal'
export type ActiveNatalTier = 'full'

export type AspectType =
  | 'conjunction'
  | 'sextile'
  | 'square'
  | 'trine'
  | 'opposition'

export type AspectPhase = 'applying' | 'separating' | 'unknown'

export type NatalPosition = {
  sign: string
  degreeInSign: number
  house: number | null
  uncertain: boolean
  retrograde?: boolean
}

export type NatalAngles = {
  asc: { sign: string; degreeInSign: number }
  mc: { sign: string; degreeInSign: number }
  dsc: { sign: string; degreeInSign: number }
  ic: { sign: string; degreeInSign: number }
}

export type NatalMoonPhase = {
  phase: PhaseName
  illumination: number
  age: number
  waxing: boolean
}

export type NatalChart = {
  positions: Record<PlanetKey, NatalPosition>
  angles: NatalAngles | null
  moonPhase: NatalMoonPhase | null
  houseCusps?: number[]
  housesReliable: boolean
  tier: Tier
  cuspUncertainBodies: PlanetKey[]
  chartIntegrity: 'ok' | 'partial'
}

const PLANET_KEYS: readonly PlanetKey[] = [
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
]

const ZODIAC_SIGNS: ReadonlySet<string> = new Set([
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
])

const MOON_PHASES: ReadonlySet<string> = new Set([
  'new',
  'waxingCrescent',
  'firstQuarter',
  'waxingGibbous',
  'full',
  'waningGibbous',
  'thirdQuarter',
  'waningCrescent',
])

const hasFinitePlacement = (value: unknown): value is NatalPosition => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false
  const position = value as Partial<NatalPosition>
  return (
    typeof position.sign === 'string' &&
    ZODIAC_SIGNS.has(position.sign) &&
    typeof position.degreeInSign === 'number' &&
    Number.isFinite(position.degreeInSign) &&
    position.degreeInSign >= 0 &&
    position.degreeInSign < 30 &&
    typeof position.house === 'number' &&
    Number.isInteger(position.house) &&
    position.house >= 1 &&
    position.house <= 12 &&
    position.uncertain === false &&
    (position.retrograde === undefined || typeof position.retrograde === 'boolean')
  )
}

const hasFiniteAngle = (value: unknown): boolean => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false
  const angle = value as { sign?: unknown; degreeInSign?: unknown }
  return (
    typeof angle.sign === 'string' &&
    ZODIAC_SIGNS.has(angle.sign) &&
    typeof angle.degreeInSign === 'number' &&
    Number.isFinite(angle.degreeInSign) &&
    angle.degreeInSign >= 0 &&
    angle.degreeInSign < 30
  )
}

const hasValidMoonPhase = (value: unknown): value is NatalMoonPhase => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false
  const moonPhase = value as Partial<NatalMoonPhase>
  return (
    typeof moonPhase.phase === 'string' &&
    MOON_PHASES.has(moonPhase.phase) &&
    typeof moonPhase.illumination === 'number' &&
    Number.isFinite(moonPhase.illumination) &&
    moonPhase.illumination >= 0 &&
    moonPhase.illumination <= 1 &&
    typeof moonPhase.age === 'number' &&
    Number.isFinite(moonPhase.age) &&
    moonPhase.age >= 0 &&
    moonPhase.age < 30 &&
    typeof moonPhase.waxing === 'boolean'
  )
}

export const isFullNatalChart = (value: unknown): value is NatalChart => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false
  const chart = value as Partial<NatalChart>
  if (!(
    chart.tier === 'full' &&
    chart.housesReliable === true &&
    chart.chartIntegrity === 'ok' &&
    hasValidMoonPhase(chart.moonPhase) &&
    chart.angles !== null &&
    typeof chart.angles === 'object' &&
    Array.isArray(chart.cuspUncertainBodies) &&
    chart.cuspUncertainBodies.length === 0 &&
    chart.positions !== null &&
    typeof chart.positions === 'object'
  )) return false

  const angles = chart.angles as Partial<NatalAngles>
  if (![angles.asc, angles.mc, angles.dsc, angles.ic].every(hasFiniteAngle)) {
    return false
  }

  if (chart.houseCusps !== undefined &&
      (!Array.isArray(chart.houseCusps) || !areHouseCuspsMonotonic(chart.houseCusps))) {
    return false
  }

  const positions = chart.positions as Partial<Record<PlanetKey, NatalPosition>>
  return PLANET_KEYS.every((key) => hasFinitePlacement(positions[key]))
}

export type AspectNatalTarget =
  | { kind: 'planet'; key: PlanetKey }
  | { kind: 'angle'; key: 'asc' | 'mc' | 'dsc' | 'ic' }

export type AspectInOrb = {
  transitPlanet: PlanetKey
  natalTarget: AspectNatalTarget
  aspectType: AspectType
  separation: number
  orb: number
  phase: AspectPhase
  exactInDays?: number
}

export type TransitInHouse = {
  transitPlanet: PlanetKey
  natalHouse: number
}

export type AspectOrbConfig = {
  conjunction: number
  sextile: number
  square: number
  trine: number
  opposition: number
  moonInvolved?: number
}
