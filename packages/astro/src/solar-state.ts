const JULIAN_EPOCH_MS = 2_440_587.5
const MS_PER_DAY = 86_400_000

// −0.833° geometric altitude: 34′ mean atmospheric refraction plus the Sun's
// 16′ semidiameter. The convention shared by NOAA and the USNO almanac.
export const SUNRISE_ALTITUDE_DEG = -0.833

export const toRadians = (degrees: number): number => (degrees * Math.PI) / 180
export const toDegrees = (radians: number): number => (radians * 180) / Math.PI

export const normalizeDegrees = (degrees: number): number => {
  const wrapped = degrees % 360
  return wrapped < 0 ? wrapped + 360 : wrapped
}

export const normalizeLongitude = (longitude: number): number => {
  const wrapped = normalizeDegrees(longitude)
  return wrapped > 180 ? wrapped - 360 : wrapped
}

const julianDayOf = (ms: number): number => ms / MS_PER_DAY + JULIAN_EPOCH_MS

export type SolarState = {
  declinationDeg: number
  equationOfTimeMinutes: number
}

// Coefficients from the NOAA Solar Calculator (gml.noaa.gov/grad/solcalc),
// itself Meeus, Astronomical Algorithms, ch. 22 and 25.
export const solarStateAt = (ms: number): SolarState => {
  const centuries = (julianDayOf(ms) - 2_451_545) / 36_525

  const meanLongitudeDeg = normalizeDegrees(
    280.46646 + centuries * (36_000.76983 + centuries * 0.0003032),
  )
  const meanAnomalyDeg =
    357.52911 + centuries * (35_999.05029 - 0.0001537 * centuries)
  const eccentricity =
    0.016708634 - centuries * (0.000042037 + 0.0000001267 * centuries)

  const meanAnomalyRad = toRadians(meanAnomalyDeg)
  const centreDeg =
    Math.sin(meanAnomalyRad) *
      (1.914602 - centuries * (0.004817 + 0.000014 * centuries)) +
    Math.sin(2 * meanAnomalyRad) * (0.019993 - 0.000101 * centuries) +
    Math.sin(3 * meanAnomalyRad) * 0.000289

  const ascendingNodeDeg = 125.04 - 1_934.136 * centuries
  const apparentLongitudeDeg =
    meanLongitudeDeg +
    centreDeg -
    0.00569 -
    0.00478 * Math.sin(toRadians(ascendingNodeDeg))

  const meanObliquityDeg =
    23 +
    (26 +
      (21.448 -
        centuries * (46.815 + centuries * (0.00059 - centuries * 0.001813))) /
        60) /
      60
  const obliquityDeg =
    meanObliquityDeg + 0.00256 * Math.cos(toRadians(ascendingNodeDeg))

  const declinationDeg = toDegrees(
    Math.asin(
      Math.sin(toRadians(obliquityDeg)) *
        Math.sin(toRadians(apparentLongitudeDeg)),
    ),
  )

  const varY = Math.tan(toRadians(obliquityDeg / 2)) ** 2
  const meanLongitudeRad = toRadians(meanLongitudeDeg)
  const equationOfTimeMinutes =
    4 *
    toDegrees(
      varY * Math.sin(2 * meanLongitudeRad) -
        2 * eccentricity * Math.sin(meanAnomalyRad) +
        4 *
          eccentricity *
          varY *
          Math.sin(meanAnomalyRad) *
          Math.cos(2 * meanLongitudeRad) -
        0.5 * varY * varY * Math.sin(4 * meanLongitudeRad) -
        1.25 * eccentricity * eccentricity * Math.sin(2 * meanAnomalyRad),
    )

  return { declinationDeg, equationOfTimeMinutes }
}

/**
 * Clamping the cosine is the one polar rule: a value past ±1 saturates the half-day
 * to 0° (the Sun never clears −0.833°) or 180° (it never sinks below it).
 */
export const sunriseHourAngleDeg = (
  latitudeDeg: number,
  declinationDeg: number,
): number => {
  const latitudeRad = toRadians(latitudeDeg)
  const declinationRad = toRadians(declinationDeg)
  const denominator = Math.cos(latitudeRad) * Math.cos(declinationRad)
  if (denominator === 0) return 0

  const cosHourAngle =
    (Math.cos(toRadians(90 - SUNRISE_ALTITUDE_DEG)) -
      Math.sin(latitudeRad) * Math.sin(declinationRad)) /
    denominator

  return toDegrees(Math.acos(Math.max(-1, Math.min(1, cosHourAngle))))
}
