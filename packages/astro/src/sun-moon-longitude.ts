const DEG_TO_RAD = Math.PI / 180
const JULIAN_EPOCH_MS = 2_440_587.5
const MS_PER_DAY = 86_400_000
const J2000_JULIAN_DAY = 2_451_545.0
const DAYS_PER_JULIAN_CENTURY = 36_525

const normalizeDegrees = (degrees: number): number => ((degrees % 360) + 360) % 360

const julianCenturiesSinceJ2000 = (date: Date): number => {
  const julianDay = date.getTime() / MS_PER_DAY + JULIAN_EPOCH_MS
  return (julianDay - J2000_JULIAN_DAY) / DAYS_PER_JULIAN_CENTURY
}

// Meeus, Astronomical Algorithms, ch. 25 — low-precision apparent solar
// longitude (mean longitude + equation of centre), ~0.01deg accuracy.
export const sunEclipticLongitudeDeg = (date: Date): number => {
  const T = julianCenturiesSinceJ2000(date)
  const meanLongitudeDeg = 280.46646 + T * (36000.76983 + 0.0003032 * T)
  const meanAnomalyDeg = 357.52911 + T * (35999.05029 - 0.0001537 * T)
  const meanAnomalyRad = meanAnomalyDeg * DEG_TO_RAD
  const equationOfCentreDeg =
    (1.914602 - T * (0.004817 + 0.000014 * T)) * Math.sin(meanAnomalyRad) +
    (0.019993 - 0.000101 * T) * Math.sin(2 * meanAnomalyRad) +
    0.000289 * Math.sin(3 * meanAnomalyRad)
  return normalizeDegrees(meanLongitudeDeg + equationOfCentreDeg)
}

// Meeus, Astronomical Algorithms, ch. 47 — abridged lunar longitude series
// (the ~19 leading periodic terms of the full ΣL table), ~0.05deg accuracy.
export const moonEclipticLongitudeDeg = (date: Date): number => {
  const T = julianCenturiesSinceJ2000(date)
  const meanLongitudeDeg = 218.3164477 + T * (481267.88123421 + T * (-0.0015786 + T / 538841))
  const meanElongationDeg = 297.8501921 + T * (445267.1114034 + T * (-0.0018819 + T / 545868))
  const sunMeanAnomalyDeg = 357.5291092 + T * (35999.0502909 - 0.0001536 * T)
  const moonMeanAnomalyDeg = 134.9633964 + T * (477198.8675055 + T * (0.0087414 + T / 69699))
  const moonArgumentOfLatitudeDeg =
    93.2720950 + T * (483202.0175233 + T * (-0.0036539 - T / 3526000))

  const D = meanElongationDeg * DEG_TO_RAD
  const M = sunMeanAnomalyDeg * DEG_TO_RAD
  const Mp = moonMeanAnomalyDeg * DEG_TO_RAD
  const F = moonArgumentOfLatitudeDeg * DEG_TO_RAD

  const longitudePerturbationDeg =
    6.288774 * Math.sin(Mp) +
    1.274027 * Math.sin(2 * D - Mp) +
    0.658314 * Math.sin(2 * D) +
    0.213618 * Math.sin(2 * Mp) -
    0.185116 * Math.sin(M) -
    0.114332 * Math.sin(2 * F) +
    0.058793 * Math.sin(2 * D - 2 * Mp) +
    0.057066 * Math.sin(2 * D - M - Mp) +
    0.053322 * Math.sin(2 * D + Mp) +
    0.045758 * Math.sin(2 * D - M) -
    0.040923 * Math.sin(M - Mp) -
    0.034720 * Math.sin(D) -
    0.030383 * Math.sin(M + Mp) +
    0.015327 * Math.sin(2 * D - 2 * F) -
    0.012528 * Math.sin(Mp + 2 * F) +
    0.010980 * Math.sin(Mp - 2 * F) +
    0.010675 * Math.sin(4 * D - Mp) +
    0.010034 * Math.sin(3 * Mp) +
    0.008548 * Math.sin(4 * D - 2 * Mp)

  return normalizeDegrees(meanLongitudeDeg + longitudePerturbationDeg)
}
