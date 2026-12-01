import {
  normalizeLongitude,
  solarStateAt,
  toDegrees,
  toRadians,
} from './solar-state'

export const SUN_LIGHT_BUCKETS = ['full-light', 'dusk', 'dark', 'dawn'] as const
export type SunLightBucket = (typeof SUN_LIGHT_BUCKETS)[number]

export const FULL_LIGHT_ALTITUDE_DEG = 6
export const DARK_ALTITUDE_DEG = -6

const MS_PER_MINUTE = 60_000
const MINUTES_PER_DAY = 1440
const MINUTES_PER_DEGREE_OF_ROTATION = 4
const HALF_TURN_DEG = 180
const POLE_LATITUDE_DEG = 90

type SunPosition = {
  altitudeDeg: number
  hourAngleDeg: number
}

const normalizeHourAngle = (degrees: number): number => {
  const wrapped = (((degrees + HALF_TURN_DEG) % 360) + 360) % 360
  return wrapped - HALF_TURN_DEG
}

const isClassifiableInput = (at: Date, latitude: number, longitude: number): boolean =>
  Number.isFinite(at.getTime()) &&
  Number.isFinite(latitude) &&
  Number.isFinite(longitude) &&
  Math.abs(latitude) < POLE_LATITUDE_DEG

const sunPositionAt = (at: Date, latitude: number, longitude: number): SunPosition | null => {
  if (!isClassifiableInput(at, latitude, longitude)) return null
  const ms = at.getTime()
  const { declinationDeg, equationOfTimeMinutes } = solarStateAt(ms)
  const utcMinutes = (((ms / MS_PER_MINUTE) % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY
  const trueSolarMinutes =
    utcMinutes + MINUTES_PER_DEGREE_OF_ROTATION * normalizeLongitude(longitude) + equationOfTimeMinutes
  const hourAngleDeg = normalizeHourAngle(
    trueSolarMinutes / MINUTES_PER_DEGREE_OF_ROTATION - HALF_TURN_DEG,
  )
  const latitudeRad = toRadians(latitude)
  const declinationRad = toRadians(declinationDeg)
  const sinAltitude =
    Math.sin(latitudeRad) * Math.sin(declinationRad) +
    Math.cos(latitudeRad) * Math.cos(declinationRad) * Math.cos(toRadians(hourAngleDeg))
  return {
    altitudeDeg: toDegrees(Math.asin(Math.max(-1, Math.min(1, sinAltitude)))),
    hourAngleDeg,
  }
}

/**
 * Geometric altitude of the centre of the Sun's disc: no refraction and no semidiameter,
 * the convention civil twilight is defined in.
 */
export const sunAltitudeDeg = (at: Date, latitude: number, longitude: number): number | null =>
  sunPositionAt(at, latitude, longitude)?.altitudeDeg ?? null

/**
 * The band between the two thresholds is split by the hour angle, never by the clock:
 * a negative hour angle is a climbing Sun.
 */
export const sunLightBucket = (
  at: Date,
  latitude: number,
  longitude: number,
): SunLightBucket | null => {
  const position = sunPositionAt(at, latitude, longitude)
  if (position === null) return null
  if (position.altitudeDeg >= FULL_LIGHT_ALTITUDE_DEG) return 'full-light'
  if (position.altitudeDeg < DARK_ALTITUDE_DEG) return 'dark'
  return position.hourAngleDeg < 0 ? 'dawn' : 'dusk'
}
