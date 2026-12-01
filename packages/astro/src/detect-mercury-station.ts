import {
  computeVelocities,
  findStations,
  samplePlanetDaily,
  type Station,
  type VelocitySample,
} from './detect-station'

export type MercuryStation =
  | 'pre-shadow'
  | 'stationing-rx'
  | 'mid-rx'
  | 'stationing-direct'
  | 'post-shadow'

const MS_PER_DAY = 24 * 60 * 60 * 1000

const SWEEP_DAYS = 20

const STATIONING_HALF_WIDTH_DAYS = 2
const PRE_SHADOW_DAYS = 10
const POST_SHADOW_DAYS = 14

const sampleDaily = (anchor: Date): ReturnType<typeof samplePlanetDaily> => {
  const start = new Date(anchor.getTime() - SWEEP_DAYS * MS_PER_DAY)
  const end = new Date(anchor.getTime() + SWEEP_DAYS * MS_PER_DAY)
  return samplePlanetDaily('mercury', start, end)
}

const findNearestSample = (
  samples: VelocitySample[],
  target: Date,
): VelocitySample | null => {
  if (samples.length === 0) return null
  let best: VelocitySample = samples[0]!
  let bestDiff = Math.abs(samples[0]!.date.getTime() - target.getTime())
  for (const s of samples) {
    const diff = Math.abs(s.date.getTime() - target.getTime())
    if (diff < bestDiff) {
      best = s
      bestDiff = diff
    }
  }
  return best
}

export type MercuryCycle = {
  phase: MercuryStation
  cycleAnchor: Date | null
}

const RX_PHASES: ReadonlySet<MercuryStation> = new Set([
  'pre-shadow',
  'stationing-rx',
  'mid-rx',
])

const cycleAnchorFor = (
  phase: MercuryStation,
  stations: Station[],
  anchor: Date,
): Date | null => {
  const kind: Station['kind'] = RX_PHASES.has(phase) ? 'rx' : 'direct'
  const anchorMs = anchor.getTime()
  let nearest: Station | null = null
  let nearestDiff = Number.POSITIVE_INFINITY
  for (const s of stations) {
    if (s.kind !== kind) continue
    const diff = Math.abs(s.at.getTime() - anchorMs)
    if (diff < nearestDiff) {
      nearest = s
      nearestDiff = diff
    }
  }
  return nearest?.at ?? null
}

const classifyMercury = (
  anchor: Date,
): { phase: MercuryStation | null; stations: Station[] } => {
  const samples = sampleDaily(anchor)
  if (samples.length < 3) return { phase: null, stations: [] }
  const velocities = computeVelocities(samples)
  if (velocities.length === 0) return { phase: null, stations: [] }
  const stations = findStations(velocities)

  const today = findNearestSample(velocities, anchor)
  if (today === null) return { phase: null, stations }

  const stationDaysFrom = (s: Station): number =>
    (s.at.getTime() - anchor.getTime()) / MS_PER_DAY

  for (const s of stations) {
    const days = stationDaysFrom(s)
    if (Math.abs(days) <= STATIONING_HALF_WIDTH_DAYS) {
      return {
        phase: s.kind === 'rx' ? 'stationing-rx' : 'stationing-direct',
        stations,
      }
    }
  }

  const todayIsDirect = today.velocity > 0

  if (!todayIsDirect) {
    return { phase: 'mid-rx', stations }
  }

  let nearestPastDirect: Station | null = null
  let nearestPastDirectDays = Number.NEGATIVE_INFINITY
  let nearestFutureRx: Station | null = null
  let nearestFutureRxDays = Number.POSITIVE_INFINITY
  for (const s of stations) {
    const days = stationDaysFrom(s)
    if (s.kind === 'direct' && days < 0 && days > nearestPastDirectDays) {
      nearestPastDirect = s
      nearestPastDirectDays = days
    }
    if (s.kind === 'rx' && days > 0 && days < nearestFutureRxDays) {
      nearestFutureRx = s
      nearestFutureRxDays = days
    }
  }

  const postShadowActive =
    nearestPastDirect !== null &&
    -nearestPastDirectDays <= POST_SHADOW_DAYS
  const preShadowActive =
    nearestFutureRx !== null && nearestFutureRxDays <= PRE_SHADOW_DAYS

  if (postShadowActive && preShadowActive) {
    if (Math.abs(nearestPastDirectDays) <= nearestFutureRxDays) {
      return { phase: 'post-shadow', stations }
    }
    return { phase: 'pre-shadow', stations }
  }
  if (postShadowActive) return { phase: 'post-shadow', stations }
  if (preShadowActive) return { phase: 'pre-shadow', stations }

  return { phase: null, stations }
}

export const detectMercuryStation = (anchor: Date): MercuryStation | null =>
  classifyMercury(anchor).phase

export const detectMercuryCycle = (anchor: Date): MercuryCycle | null => {
  const { phase, stations } = classifyMercury(anchor)
  if (phase === null) return null
  return { phase, cycleAnchor: cycleAnchorFor(phase, stations, anchor) }
}
