import type { PhaseName } from './types'
import { phaseFromAngle, SYNODIC_MONTH_DAYS } from './moon-phase'
import { sunMoonDelta } from './sun-moon-delta'
import { findLunationInstant, type SyzygyEventType } from './find-lunation-instant'
import type { EclipseLunationEvent } from './eclipse-lunation'

export const LUNAR_STATIONS = ['new', 'firstQuarter', 'full', 'thirdQuarter'] as const

export type LunarStation = (typeof LUNAR_STATIONS)[number]

export type CurrentLunarStation = {
  station: LunarStation
  instant: string
}

const STATION_EVENT: Record<LunarStation, SyzygyEventType> = {
  new: 'new-moon',
  firstQuarter: 'first-quarter',
  full: 'full-moon',
  thirdQuarter: 'last-quarter',
}

const STATION_ECLIPSE_EVENT: Record<LunarStation, EclipseLunationEvent | null> = {
  new: 'new',
  firstQuarter: null,
  full: 'full',
  thirdQuarter: null,
}

const MS_PER_DAY = 24 * 60 * 60 * 1000

/**
 * The widest half-window a station can span: +/-12 deg of elongation at the
 * moon's slowest apparent rate (~11.0 deg/day near apogee) is ~1.09 days, so a
 * 1.5-day reach is a superset of every real station window. Membership is
 * always decided by recomputing the phase, never by this bound.
 */
export const STATION_ATTACH_MAX_DAYS = 1.5

const SYNODIC_VARIATION_DAYS = 0.5

export const isLunarStation = (phase: PhaseName): phase is LunarStation =>
  (LUNAR_STATIONS as readonly PhaseName[]).includes(phase)

export const lunarStationEvent = (station: LunarStation): SyzygyEventType =>
  STATION_EVENT[station]

export const lunarStationEclipseEvent = (station: LunarStation): EclipseLunationEvent | null =>
  STATION_ECLIPSE_EVENT[station]

export const moonPhaseAngleAt = (at: Date): number | null => {
  const elongation = sunMoonDelta(at, 0)
  if (elongation === null) return null
  return ((elongation % 360) + 360) % 360
}

export const moonPhaseAt = (at: Date): PhaseName | null => {
  const angle = moonPhaseAngleAt(at)
  return angle === null ? null : phaseFromAngle(angle)
}

export const lunarStationAt = (at: Date): LunarStation | null => {
  const phase = moonPhaseAt(at)
  return phase !== null && isLunarStation(phase) ? phase : null
}

export const resolveCurrentLunarStation = (at: Date): CurrentLunarStation | null => {
  const station = lunarStationAt(at)
  if (station === null) return null
  const instant = findLunationInstant(at, STATION_EVENT[station])
  if (instant === null) return null
  return { station, instant }
}

export type LunarStationInstantsBackInput = {
  station: LunarStation
  fromInstant: string
  notBefore: Date
  maxInstants: number
}

/**
 * Each backward step anchors on the previously-found instant rather than on a
 * multiple of the mean synodic month measured from `now`: findLunationInstant
 * refuses any anchor more than 26 deg from the station and returns null rather
 * than throwing, so an anchor chain that drifts (or starts) outside that range
 * fails silently and the series comes back empty. Anchoring on the previous
 * instant keeps every anchor within the synodic month's own ~0.4-day variation.
 */
export const lunarStationInstantsBack = ({
  station,
  fromInstant,
  notBefore,
  maxInstants,
}: LunarStationInstantsBackInput): string[] => {
  const event = STATION_EVENT[station]
  const instants = [fromInstant]
  const earliestUseful = notBefore.getTime() - STATION_ATTACH_MAX_DAYS * MS_PER_DAY
  let previous = new Date(fromInstant).getTime()

  while (instants.length < maxInstants) {
    const estimated = previous - SYNODIC_MONTH_DAYS * MS_PER_DAY
    if (estimated + SYNODIC_VARIATION_DAYS * MS_PER_DAY < earliestUseful) break
    const found = findLunationInstant(new Date(estimated), event)
    if (found === null) break
    const foundMs = new Date(found).getTime()
    if (foundMs >= previous) break
    instants.push(found)
    previous = foundMs
  }

  return instants
}
