import {
  SUNRISE_ALTITUDE_DEG,
  normalizeLongitude,
  solarStateAt,
  sunriseHourAngleDeg,
} from './solar-state'

export type PolarState = 'none' | 'midnight-sun' | 'polar-night'

export type SolarEvents = {
  sunriseAt: Date | null
  sunsetAt: Date | null
  solarNoonAt: Date
  daylightMinutes: number
  polar: PolarState
}

const MS_PER_MINUTE = 60_000
const MS_PER_HOUR = 3_600_000
const MINUTES_PER_DAY = 1440
const DEGREES_PER_HOUR = 15
const MS_PER_DAY = 86_400_000
const MINUTES_PER_DEGREE_OF_ROTATION = 4
const REFINEMENT_PASSES = 2

const finiteOrZero = (value: number): number =>
  Number.isFinite(value) ? value : 0

const clampLatitude = (latitude: number): number =>
  Math.max(-90, Math.min(90, latitude))

const upperTransitAltitudeDeg = (
  latitudeDeg: number,
  declinationDeg: number,
): number => 90 - Math.abs(latitudeDeg - declinationDeg)

const lowerTransitAltitudeDeg = (
  latitudeDeg: number,
  declinationDeg: number,
): number => Math.abs(latitudeDeg + declinationDeg) - 90

const polarStateOf = (
  latitudeDeg: number,
  declinationAtUpperTransitDeg: number,
  declinationAtLowerTransitDeg: number,
): PolarState => {
  if (
    upperTransitAltitudeDeg(latitudeDeg, declinationAtUpperTransitDeg) <=
    SUNRISE_ALTITUDE_DEG
  ) {
    return 'polar-night'
  }
  if (
    lowerTransitAltitudeDeg(latitudeDeg, declinationAtLowerTransitDeg) >=
    SUNRISE_ALTITUDE_DEG
  ) {
    return 'midnight-sun'
  }
  return 'none'
}

const localSolarMidnightUtcMs = (date: Date, longitude: number): number => {
  const shifted = new Date(
    date.getTime() + (longitude / DEGREES_PER_HOUR) * MS_PER_HOUR,
  )
  return Date.UTC(
    shifted.getUTCFullYear(),
    shifted.getUTCMonth(),
    shifted.getUTCDate(),
  )
}

const solarNoonMsFor = (
  midnightUtcMs: number,
  longitude: number,
  equationOfTimeMinutes: number,
): number =>
  midnightUtcMs +
  (MINUTES_PER_DAY / 2 -
    MINUTES_PER_DEGREE_OF_ROTATION * longitude -
    equationOfTimeMinutes) *
    MS_PER_MINUTE

const refineSolarNoonMs = (
  midnightUtcMs: number,
  longitude: number,
): number => {
  let noonMs = solarNoonMsFor(midnightUtcMs, longitude, 0)
  for (let pass = 0; pass < REFINEMENT_PASSES; pass += 1) {
    noonMs = solarNoonMsFor(
      midnightUtcMs,
      longitude,
      solarStateAt(noonMs).equationOfTimeMinutes,
    )
  }
  return noonMs
}

const refineEventMs = (
  midnightUtcMs: number,
  longitude: number,
  latitude: number,
  direction: -1 | 1,
  seedMs: number,
): number => {
  let eventMs = seedMs
  for (let pass = 0; pass < REFINEMENT_PASSES; pass += 1) {
    const { declinationDeg, equationOfTimeMinutes } = solarStateAt(eventMs)
    const noonMs = solarNoonMsFor(
      midnightUtcMs,
      longitude,
      equationOfTimeMinutes,
    )
    eventMs =
      noonMs +
      direction *
        sunriseHourAngleDeg(latitude, declinationDeg) *
        MINUTES_PER_DEGREE_OF_ROTATION *
        MS_PER_MINUTE
  }
  return eventMs
}

// Returns the events of the local solar day containing `date` — the day is
// bounded by longitude-derived mean solar midnight, not by any civil time zone,
// so a caller may pass a plain `new Date()` and get the sunset a person at those
// coordinates is about to see rather than the one on the UTC calendar date.
export const solarEventsFor = (
  date: Date,
  latitude: number,
  longitude: number,
): SolarEvents => {
  const lat = clampLatitude(finiteOrZero(latitude))
  const lng = normalizeLongitude(finiteOrZero(longitude))
  const midnightUtcMs = localSolarMidnightUtcMs(date, lng)

  const solarNoonMs = refineSolarNoonMs(midnightUtcMs, lng)
  const solarNoonAt = new Date(solarNoonMs)

  const { declinationDeg: noonDeclinationDeg } = solarStateAt(solarNoonMs)
  const lowerTransitMs = solarNoonMs + MS_PER_DAY / 2
  const { declinationDeg: lowerTransitDeclinationDeg } =
    solarStateAt(lowerTransitMs)
  const polar = polarStateOf(lat, noonDeclinationDeg, lowerTransitDeclinationDeg)

  if (polar !== 'none') {
    return {
      sunriseAt: null,
      sunsetAt: null,
      solarNoonAt,
      daylightMinutes: polar === 'midnight-sun' ? MINUTES_PER_DAY : 0,
      polar,
    }
  }

  const halfDayMs =
    sunriseHourAngleDeg(lat, noonDeclinationDeg) *
    MINUTES_PER_DEGREE_OF_ROTATION *
    MS_PER_MINUTE
  const sunriseMs = refineEventMs(
    midnightUtcMs,
    lng,
    lat,
    -1,
    solarNoonMs - halfDayMs,
  )
  const sunsetMs = refineEventMs(
    midnightUtcMs,
    lng,
    lat,
    1,
    solarNoonMs + halfDayMs,
  )

  const sunriseAt = new Date(sunriseMs)
  const sunsetAt = new Date(sunsetMs)

  return {
    sunriseAt,
    sunsetAt,
    solarNoonAt,
    daylightMinutes:
      (sunsetAt.getTime() - sunriseAt.getTime()) / MS_PER_MINUTE,
    polar: 'none',
  }
}
