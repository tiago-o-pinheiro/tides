export type SolarStationEvent =
  | 'march-equinox'
  | 'june-solstice'
  | 'september-equinox'
  | 'december-solstice'

const DEG_TO_RAD = Math.PI / 180
const JULIAN_EPOCH_MS = 2_440_587.5
const MS_PER_DAY = 86_400_000
const J2000_JULIAN_DAY = 2_451_545.0
const DAYS_PER_JULIAN_CENTURY = 36_525
const SECONDS_PER_DAY = 86_400
const ANCIENT_MODERN_SPLIT_YEAR = 1000

// Meeus, Astronomical Algorithms ch. 27, table 27.a — JDE0 of each station,
// years -1000 to +1000, argument Y = year / 1000.
const JDE0_ANCIENT: Record<SolarStationEvent, readonly number[]> = {
  'march-equinox': [1721139.29189, 365242.1374, 0.06134, 0.00111, -0.00071],
  'june-solstice': [1721233.25401, 365241.72562, -0.05323, 0.00907, 0.00025],
  'september-equinox': [1721325.70455, 365242.49558, -0.11677, -0.00297, 0.00074],
  'december-solstice': [1721414.39987, 365242.88257, -0.00769, -0.00933, -0.00006],
}

// Table 27.b — years +1000 to +3000, argument Y = (year - 2000) / 1000.
const JDE0_MODERN: Record<SolarStationEvent, readonly number[]> = {
  'march-equinox': [2451623.80984, 365242.37404, 0.05169, -0.00411, -0.00057],
  'june-solstice': [2451716.56767, 365241.62603, 0.00325, 0.00888, -0.0003],
  'september-equinox': [2451810.21715, 365242.01767, -0.11575, 0.00337, 0.00078],
  'december-solstice': [2451900.05952, 365242.74049, -0.06223, -0.00823, 0.00032],
}

// Table 27.c — the 24-term periodic correction shared by all four stations.
// Each tuple is [amplitude (0.00001deg units), phase (deg), rate (deg / Julian century)].
const PERIODIC_TERMS: ReadonlyArray<readonly [number, number, number]> = [
  [485, 324.96, 1934.136],
  [203, 337.23, 32964.467],
  [199, 342.08, 20.186],
  [182, 27.85, 445267.112],
  [156, 73.14, 45036.886],
  [136, 171.52, 22518.443],
  [77, 222.54, 65928.934],
  [74, 296.72, 3034.906],
  [70, 243.58, 9037.513],
  [58, 119.81, 33718.147],
  [52, 297.17, 150.678],
  [50, 21.02, 2281.226],
  [45, 247.54, 29929.562],
  [44, 325.15, 31555.956],
  [29, 60.93, 4443.417],
  [18, 155.12, 67555.328],
  [17, 288.79, 4562.452],
  [16, 198.04, 62894.029],
  [14, 199.76, 31436.921],
  [12, 95.39, 14577.848],
  [12, 287.11, 31931.756],
  [12, 320.81, 34777.259],
  [9, 227.73, 1222.114],
  [8, 15.45, 16859.074],
]

const evaluatePolynomial = (coefficients: readonly number[], x: number): number =>
  coefficients.reduce((sum, coefficient, power) => sum + coefficient * x ** power, 0)

const approximateStationJde = (year: number, event: SolarStationEvent): number => {
  const isAncient = year < ANCIENT_MODERN_SPLIT_YEAR
  const x = isAncient ? year / 1000 : (year - 2000) / 1000
  const jde0 = evaluatePolynomial((isAncient ? JDE0_ANCIENT : JDE0_MODERN)[event], x)

  const T = (jde0 - J2000_JULIAN_DAY) / DAYS_PER_JULIAN_CENTURY
  const W = (35999.373 * T - 2.47) * DEG_TO_RAD
  const deltaLambda = 1 + 0.0334 * Math.cos(W) + 0.0007 * Math.cos(2 * W)

  const periodicCorrectionDeg = PERIODIC_TERMS.reduce(
    (sum, [amplitude, phaseDeg, ratePerCentury]) =>
      sum + amplitude * Math.cos((phaseDeg + ratePerCentury * T) * DEG_TO_RAD),
    0,
  )

  return jde0 + (0.00001 * periodicCorrectionDeg) / deltaLambda
}

/**
 * ΔT (TT minus UT) after Espenak & Meeus (2006), "Polynomial Expressions for
 * Delta T". The station JDE above is Terrestrial Time; without this the
 * result drifts from civil UTC by the era's ΔT (currently ~70s, over a
 * minute since 1900, tens of seconds even at J2000) — enough on its own to
 * push a station outside a two-minute tolerance.
 */
const deltaTSeconds = (year: number): number => {
  if (year < -500) {
    const u = (year - 1820) / 100
    return -20 + 32 * u ** 2
  }
  if (year < 500) {
    const u = year / 100
    return evaluatePolynomial(
      [10583.6, -1014.41, 33.78311, -5.952053, -0.1798452, 0.022174192, 0.0090316521],
      u,
    )
  }
  if (year < 1600) {
    const u = (year - 1000) / 100
    return evaluatePolynomial(
      [1574.2, -556.01, 71.23472, 0.319781, -0.8503463, -0.005050998, 0.0083572073],
      u,
    )
  }
  if (year < 1700) {
    const t = year - 1600
    return 120 - 0.9808 * t - 0.01532 * t ** 2 + t ** 3 / 7129
  }
  if (year < 1800) {
    const t = year - 1700
    return 8.83 + 0.1603 * t - 0.0059285 * t ** 2 + 0.00013336 * t ** 3 - t ** 4 / 1_174_000
  }
  if (year < 1860) {
    const t = year - 1800
    return evaluatePolynomial(
      [13.72, -0.332447, 0.0068612, 0.0041116, -0.00037436, 0.0000121272, -0.0000001699, 0.000000000875],
      t,
    )
  }
  if (year < 1900) {
    const t = year - 1860
    return 7.62 + 0.5737 * t - 0.251754 * t ** 2 + 0.01680668 * t ** 3 - 0.0004473624 * t ** 4 + t ** 5 / 233_174
  }
  if (year < 1920) {
    const t = year - 1900
    return -2.79 + 1.494119 * t - 0.0598939 * t ** 2 + 0.0061966 * t ** 3 - 0.000197 * t ** 4
  }
  if (year < 1941) {
    const t = year - 1920
    return 21.2 + 0.84493 * t - 0.0761 * t ** 2 + 0.0020936 * t ** 3
  }
  if (year < 1961) {
    const t = year - 1950
    return 29.07 + 0.407 * t - t ** 2 / 233 + t ** 3 / 2547
  }
  if (year < 1986) {
    const t = year - 1975
    return 45.45 + 1.067 * t - t ** 2 / 260 - t ** 3 / 718
  }
  if (year < 2005) {
    const t = year - 2000
    return evaluatePolynomial([63.86, 0.3345, -0.060374, 0.0017275, 0.000651814, 0.00002373599], t)
  }
  if (year < 2050) {
    const t = year - 2000
    return 62.92 + 0.32217 * t + 0.005589 * t ** 2
  }
  if (year < 2150) {
    return -20 + 32 * ((year - 1820) / 100) ** 2 - 0.5628 * (2150 - year)
  }
  const u = (year - 1820) / 100
  return -20 + 32 * u ** 2
}

/**
 * The instant the Sun's apparent geocentric longitude reaches 0/90/180/270deg
 * for the given calendar `year`, i.e. the equinox or solstice the caller
 * names — never a day index. Meeus ch. 27's closed-form approximation
 * (documented to ~1-2 minutes for 1000-3000CE) plus the ΔT correction above;
 * no bisection against a longitude series, which chapter 27 exists to avoid.
 */
export const findSolarStationInstant = (year: number, event: SolarStationEvent): string | null => {
  if (!Number.isFinite(year)) return null

  const jdeTT = approximateStationJde(year, event)
  const jdUt = jdeTT - deltaTSeconds(year) / SECONDS_PER_DAY
  const ms = (jdUt - JULIAN_EPOCH_MS) * MS_PER_DAY
  return new Date(ms).toISOString()
}
