import type {
  AspectInOrb,
  AspectNatalTarget,
  AspectOrbConfig,
  AspectPhase,
  AspectType,
  NatalChart,
  PlanetKey,
} from './types'

const ASPECT_ANGLES: Record<AspectType, number> = {
  conjunction: 0,
  sextile: 60,
  square: 90,
  trine: 120,
  opposition: 180,
}

const ASPECT_TYPES: readonly AspectType[] = [
  'conjunction',
  'sextile',
  'square',
  'trine',
  'opposition',
] as const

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
] as const

const ANGLE_KEYS = ['asc', 'mc', 'dsc', 'ic'] as const
type AngleKey = (typeof ANGLE_KEYS)[number]

export const DEFAULT_ASPECT_ORBS: AspectOrbConfig = {
  conjunction: 3,
  sextile: 3,
  square: 3,
  trine: 3,
  opposition: 3,
  moonInvolved: 1,
}

export type TransitAbsLongitudes = Partial<Record<PlanetKey, number>>

export type GetAspectsOptions = {
  orbs?: AspectOrbConfig
  nextDayTransits?: TransitAbsLongitudes
}

const signedAngularDelta = (a: number, b: number): number => {
  const raw = b - a
  const wrapped = ((raw + 540) % 360) - 180
  return wrapped
}

const unsignedAngularDelta = (a: number, b: number): number =>
  Math.abs(signedAngularDelta(a, b))

const separationFromAspect = (
  transitLon: number,
  natalLon: number,
  angle: number,
): number => {
  const delta = unsignedAngularDelta(transitLon, natalLon)
  return Math.abs(delta - angle)
}

const isMoonInvolved = (
  transitPlanet: PlanetKey,
  natalTarget: AspectNatalTarget,
): boolean => {
  if (transitPlanet === 'moon') return true
  if (natalTarget.kind === 'planet' && natalTarget.key === 'moon') return true
  return false
}

const orbFor = (
  aspectType: AspectType,
  config: AspectOrbConfig,
  moonInvolved: boolean,
): number => {
  if (moonInvolved && typeof config.moonInvolved === 'number') {
    return config.moonInvolved
  }
  return config[aspectType]
}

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

const absLongitudeFromSign = (sign: string, degreeInSign: number): number | null => {
  const idx = ZODIAC_ORDER.findIndex((s) => s === sign)
  if (idx < 0) return null
  return idx * 30 + degreeInSign
}

const buildNatalLongitudes = (
  natalChart: NatalChart,
): {
  bodies: Partial<Record<PlanetKey, number>>
  angles: Partial<Record<AngleKey, number>>
} => {
  const bodies: Partial<Record<PlanetKey, number>> = {}
  for (const key of PLANET_KEYS) {
    const pos = natalChart.positions[key]
    if (!pos || typeof pos.sign !== 'string' || typeof pos.degreeInSign !== 'number') continue
    const lon = absLongitudeFromSign(pos.sign, pos.degreeInSign)
    if (lon !== null) bodies[key] = lon
  }
  const angles: Partial<Record<AngleKey, number>> = {}
  if (natalChart.angles) {
    const a = natalChart.angles
    for (const angleKey of ANGLE_KEYS) {
      const angle = a[angleKey]
      if (!angle || typeof angle.sign !== 'string' || typeof angle.degreeInSign !== 'number') continue
      const lon = absLongitudeFromSign(angle.sign, angle.degreeInSign)
      if (lon !== null) angles[angleKey] = lon
    }
  }
  return { bodies, angles }
}

const phaseAndDaysFromPair = (
  todaySeparation: number,
  tomorrowSeparation: number,
): { phase: AspectPhase; exactInDays?: number } => {
  const dailyChange = todaySeparation - tomorrowSeparation
  if (dailyChange > 0) {
    if (dailyChange < 1e-6) return { phase: 'applying' }
    const days = todaySeparation / dailyChange
    return { phase: 'applying', exactInDays: days }
  }
  const widening = tomorrowSeparation - todaySeparation
  if (widening < 1e-6) return { phase: 'separating' }
  const days = -(todaySeparation / widening)
  return { phase: 'separating', exactInDays: days }
}

const SUBDAY_PROBES = 6

const phaseAndDays = (
  todaySeparation: number,
  tomorrowSeparation: number,
  transitLon: number,
  tomorrowTransitLon: number,
  natalLon: number,
  angle: number,
): { phase: AspectPhase; exactInDays?: number } => {
  const span = signedAngularDelta(transitLon, tomorrowTransitLon)
  if (Math.abs(span) < 1e-6) {
    return phaseAndDaysFromPair(todaySeparation, tomorrowSeparation)
  }

  let minSeparation = Math.min(todaySeparation, tomorrowSeparation)
  let minFraction = todaySeparation <= tomorrowSeparation ? 0 : 1
  for (let i = 1; i < SUBDAY_PROBES; i++) {
    const fraction = i / SUBDAY_PROBES
    const probeLon = transitLon + span * fraction
    const probeSeparation = separationFromAspect(probeLon, natalLon, angle)
    if (probeSeparation < minSeparation) {
      minSeparation = probeSeparation
      minFraction = fraction
    }
  }

  if (minFraction > 0 && minFraction < 1) {
    return { phase: 'applying', exactInDays: minFraction }
  }

  return phaseAndDaysFromPair(todaySeparation, tomorrowSeparation)
}

export const getAspects = (
  transitPositions: TransitAbsLongitudes,
  natalChart: NatalChart,
  options?: GetAspectsOptions,
): AspectInOrb[] => {
  const orbs = options?.orbs ?? DEFAULT_ASPECT_ORBS
  const tomorrow = options?.nextDayTransits
  const { bodies: natalBodies, angles: natalAngles } =
    buildNatalLongitudes(natalChart)

  const out: AspectInOrb[] = []

  for (const transitKey of PLANET_KEYS) {
    const transitLon = transitPositions[transitKey]
    if (typeof transitLon !== 'number' || !Number.isFinite(transitLon)) continue

    for (const natalKey of PLANET_KEYS) {
      const natalLon = natalBodies[natalKey]
      if (typeof natalLon !== 'number') continue
      const target: AspectNatalTarget = { kind: 'planet', key: natalKey }
      pushBestAspect({
        out,
        transitKey,
        target,
        transitLon,
        natalLon,
        orbs,
        moonInvolved: isMoonInvolved(transitKey, target),
        tomorrowTransitLon: tomorrow?.[transitKey],
      })
    }

    if (natalChart.angles) {
      for (const angleKey of ANGLE_KEYS) {
        const angleLon = natalAngles[angleKey]
        if (typeof angleLon !== 'number') continue
        const target: AspectNatalTarget = { kind: 'angle', key: angleKey }
        const moonInvolved = isMoonInvolved(transitKey, target)
        pushBestAspect({
          out,
          transitKey,
          target,
          transitLon,
          natalLon: angleLon,
          orbs,
          moonInvolved,
          tomorrowTransitLon: tomorrow?.[transitKey],
        })
      }
    }
  }

  return out
}

type BestAspect = { aspectType: AspectType; separation: number; orb: number }

const bestAspectInOrb = (
  transitLon: number,
  natalLon: number,
  orbs: AspectOrbConfig,
  moonInvolved: boolean,
): BestAspect | null => {
  let best: BestAspect | null = null
  for (const aspectType of ASPECT_TYPES) {
    const angle = ASPECT_ANGLES[aspectType]
    const separation = separationFromAspect(transitLon, natalLon, angle)
    const orb = orbFor(aspectType, orbs, moonInvolved)
    if (separation > orb) continue
    if (!best || separation < best.separation) {
      best = { aspectType, separation, orb }
    }
  }
  return best
}

const buildAspectRow = (args: {
  transitKey: PlanetKey
  target: AspectNatalTarget
  transitLon: number
  natalLon: number
  best: BestAspect
  tomorrowTransitLon: number | undefined
}): AspectInOrb => {
  const { transitKey, target, transitLon, natalLon, best, tomorrowTransitLon } =
    args

  if (typeof tomorrowTransitLon === 'number' && Number.isFinite(tomorrowTransitLon)) {
    const angle = ASPECT_ANGLES[best.aspectType]
    const tomorrowSeparation = separationFromAspect(
      tomorrowTransitLon,
      natalLon,
      angle,
    )
    const { phase, exactInDays } = phaseAndDays(
      best.separation,
      tomorrowSeparation,
      transitLon,
      tomorrowTransitLon,
      natalLon,
      angle,
    )
    return {
      transitPlanet: transitKey,
      natalTarget: target,
      aspectType: best.aspectType,
      separation: best.separation,
      orb: best.orb,
      phase,
      ...(exactInDays !== undefined ? { exactInDays } : {}),
    }
  }

  return {
    transitPlanet: transitKey,
    natalTarget: target,
    aspectType: best.aspectType,
    separation: best.separation,
    orb: best.orb,
    phase: 'unknown',
  }
}

const pushBestAspect = (args: {
  out: AspectInOrb[]
  transitKey: PlanetKey
  target: AspectNatalTarget
  transitLon: number
  natalLon: number
  orbs: AspectOrbConfig
  moonInvolved: boolean
  tomorrowTransitLon: number | undefined
}): void => {
  const { out, transitKey, target, transitLon, natalLon, orbs, moonInvolved, tomorrowTransitLon } =
    args
  const best = bestAspectInOrb(transitLon, natalLon, orbs, moonInvolved)
  if (!best) return
  out.push(
    buildAspectRow({ transitKey, target, transitLon, natalLon, best, tomorrowTransitLon }),
  )
}
