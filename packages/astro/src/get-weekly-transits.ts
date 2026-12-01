import type {
  AspectNatalTarget,
  AspectOrbConfig,
  AspectType,
  NatalChart,
  PlanetKey,
} from './types'
import { getAspects, type TransitAbsLongitudes } from './get-aspects'
import { getTransitSnapshot, type TransitSnapshot } from './get-transit-snapshot'
import { isSlowBody, planetStationsInWindow } from './detect-station'

export type WeeklyTransitPhase = 'applying' | 'separating'

export type WeeklyTransitCandidate = {
  transitPlanet: PlanetKey
  natalTarget: AspectNatalTarget
  aspectType: AspectType
  exactAt: string | null
  peaksThisWeek: boolean
  phase: WeeklyTransitPhase
  tightness: number
  transitStationing?: boolean
}

export type WeeklyTransitScanConfig = {
  orbs?: AspectOrbConfig
  transitBodies?: readonly PlanetKey[]
  probeStepDays?: number
}

export type GetWeeklyTransitsInput = {
  natalChart: NatalChart
  start: Date
  end: Date
  config?: WeeklyTransitScanConfig
}

export const DEFAULT_WEEKLY_ORBS: AspectOrbConfig = {
  conjunction: 3,
  sextile: 3,
  square: 3,
  trine: 3,
  opposition: 3,
}

const DEFAULT_WEEKLY_TRANSIT_BODIES: readonly PlanetKey[] = [
  'sun',
  'mercury',
  'venus',
  'mars',
  'jupiter',
  'saturn',
  'uranus',
  'neptune',
  'pluto',
] as const

const DEFAULT_PROBE_STEP_DAYS = 1

const MS_PER_DAY = 24 * 60 * 60 * 1000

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

const snapshotToLongitudes = (
  snapshot: TransitSnapshot,
  bodies: readonly PlanetKey[],
): TransitAbsLongitudes => {
  const out: TransitAbsLongitudes = {}
  for (const key of bodies) {
    const pos = snapshot.positions[key]
    if (!pos) continue
    const lon = absLongitudeFromSign(pos.sign, pos.degree)
    if (lon !== null) out[key] = lon
  }
  return out
}

const targetToken = (target: AspectNatalTarget): string =>
  target.kind === 'planet' ? `planet:${target.key}` : `angle:${target.key}`

type Accumulator = {
  transitPlanet: PlanetKey
  natalTarget: AspectNatalTarget
  aspectType: AspectType
  tightness: number
  phaseAtFirstProbe: WeeklyTransitPhase | null
  exactAtMs: number | null
  exactSeparation: number
}

export const getWeeklyTransits = (
  input: GetWeeklyTransitsInput,
): WeeklyTransitCandidate[] => {
  const { natalChart, start, end, config } = input
  const orbs = config?.orbs ?? DEFAULT_WEEKLY_ORBS
  const bodies = config?.transitBodies ?? DEFAULT_WEEKLY_TRANSIT_BODIES
  const stepDays = config?.probeStepDays ?? DEFAULT_PROBE_STEP_DAYS
  const stepMs = stepDays * MS_PER_DAY

  const startMs = start.getTime()
  const endMs = end.getTime()
  if (!(endMs > startMs) || stepMs <= 0) return []

  const transitBodies = bodies.filter((key) => key !== 'moon')

  const probeCount = Math.ceil((endMs - startMs) / stepMs)
  const candidates = new Map<string, Accumulator>()

  for (let i = 0; i < probeCount; i++) {
    const probeMs = startMs + i * stepMs
    const probeSnapshot = getTransitSnapshot(new Date(probeMs))
    if (!probeSnapshot) continue
    const nextSnapshot = getTransitSnapshot(new Date(probeMs + stepMs))

    const transitLongitudes = snapshotToLongitudes(probeSnapshot, transitBodies)
    const nextDayTransits = nextSnapshot
      ? snapshotToLongitudes(nextSnapshot, transitBodies)
      : undefined

    const aspects = getAspects(transitLongitudes, natalChart, {
      orbs,
      ...(nextDayTransits ? { nextDayTransits } : {}),
    })

    for (const aspect of aspects) {
      if (aspect.transitPlanet === 'moon') continue

      const key = `${aspect.transitPlanet}|${targetToken(aspect.natalTarget)}|${aspect.aspectType}`
      const existing = candidates.get(key)
      const accumulator: Accumulator = existing ?? {
        transitPlanet: aspect.transitPlanet,
        natalTarget: aspect.natalTarget,
        aspectType: aspect.aspectType,
        tightness: aspect.separation,
        phaseAtFirstProbe: null,
        exactAtMs: null,
        exactSeparation: Number.POSITIVE_INFINITY,
      }

      if (aspect.separation < accumulator.tightness) {
        accumulator.tightness = aspect.separation
      }

      if (
        accumulator.phaseAtFirstProbe === null &&
        (aspect.phase === 'applying' || aspect.phase === 'separating')
      ) {
        accumulator.phaseAtFirstProbe = aspect.phase
      }

      if (
        aspect.phase === 'applying' &&
        aspect.exactInDays !== undefined &&
        aspect.exactInDays >= 0 &&
        aspect.exactInDays <= 1
      ) {
        const instantMs = probeMs + aspect.exactInDays * stepMs
        if (
          instantMs >= startMs &&
          instantMs < endMs &&
          (accumulator.exactAtMs === null ||
            aspect.separation < accumulator.exactSeparation)
        ) {
          accumulator.exactAtMs = instantMs
          accumulator.exactSeparation = aspect.separation
        }
      }

      candidates.set(key, accumulator)
    }
  }

  const stationingBySlowBody = new Map<PlanetKey, boolean>()
  for (const accumulator of candidates.values()) {
    const planet = accumulator.transitPlanet
    if (!isSlowBody(planet) || stationingBySlowBody.has(planet)) continue
    stationingBySlowBody.set(planet, planetStationsInWindow(planet, start, end))
  }

  const out: WeeklyTransitCandidate[] = []
  for (const accumulator of candidates.values()) {
    const exactAt =
      accumulator.exactAtMs !== null
        ? new Date(accumulator.exactAtMs).toISOString()
        : null
    const peaksThisWeek = exactAt !== null
    const phase: WeeklyTransitPhase = peaksThisWeek
      ? 'applying'
      : accumulator.phaseAtFirstProbe ?? 'applying'
    const candidate: WeeklyTransitCandidate = {
      transitPlanet: accumulator.transitPlanet,
      natalTarget: accumulator.natalTarget,
      aspectType: accumulator.aspectType,
      exactAt,
      peaksThisWeek,
      phase,
      tightness: accumulator.tightness,
    }
    if (isSlowBody(accumulator.transitPlanet)) {
      candidate.transitStationing =
        stationingBySlowBody.get(accumulator.transitPlanet) ?? false
    }
    out.push(candidate)
  }
  return out
}
