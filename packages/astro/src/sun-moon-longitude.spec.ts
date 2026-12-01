import { describe, it, expect } from 'vitest'
import { moonEclipticLongitudeDeg, sunEclipticLongitudeDeg } from './sun-moon-longitude'
import { getTransitSnapshot } from './get-transit-snapshot'
import { absLongitudeFromSky, samplePlanetDaily, computeVelocities } from './detect-station'
import { reduceToSignedHalfCircle } from './sun-moon-delta'

const TOLERANCE_DEG = 0.1
const DAY_MS = 24 * 60 * 60 * 1000

const angularDisagreementDeg = (a: number, b: number): number => {
  const raw = Math.abs(a - b) % 360
  return raw > 180 ? 360 - raw : raw
}

const truthElongationDeg = (at: Date): number | null => {
  const snap = getTransitSnapshot(at)
  const sun = snap?.positions.sun
  const moon = snap?.positions.moon
  if (!sun || !moon) return null
  const sunLon = absLongitudeFromSky(sun.sign, sun.degree)
  const moonLon = absLongitudeFromSky(moon.sign, moon.degree)
  if (sunLon === null || moonLon === null) return null
  return reduceToSignedHalfCircle(moonLon - sunLon)
}

const fastElongationDeg = (at: Date): number =>
  reduceToSignedHalfCircle(moonEclipticLongitudeDeg(at) - sunEclipticLongitudeDeg(at))

const worstDisagreementOver = (dates: readonly Date[]): number => {
  let worst = 0
  for (const at of dates) {
    const truth = truthElongationDeg(at)
    if (truth === null) continue
    const disagreement = angularDisagreementDeg(truth, fastElongationDeg(at))
    if (disagreement > worst) worst = disagreement
  }
  return worst
}

const RANGE_START = new Date('2015-01-01T00:00:00Z')
const RANGE_END = new Date('2030-01-01T00:00:00Z')

const uniformSampleDates = (count: number): Date[] => {
  const stepMs = (RANGE_END.getTime() - RANGE_START.getTime()) / count
  return Array.from({ length: count }, (_, i) => new Date(RANGE_START.getTime() + i * stepMs))
}

// The abridged Meeus lunar series drops the ΣL terms with the smallest
// amplitudes, and those terms carry most of their weight near lunar perigee
// and apogee — a uniform sample under-reports the true worst case, so this
// biases toward the moon's local speed extrema (daily angular velocity via
// the existing station-detection sampler, reused as a truth-side oracle).
const perigeeApogeeBiasedDates = (): Date[] => {
  const samples = samplePlanetDaily(
    'moon',
    new Date('2024-01-01T00:00:00Z'),
    new Date('2026-01-01T00:00:00Z'),
  )
  const velocities = computeVelocities(samples)
  const extremumDates: Date[] = []
  for (let i = 1; i < velocities.length - 1; i++) {
    const previous = velocities[i - 1]!.velocity
    const current = velocities[i]!.velocity
    const next = velocities[i + 1]!.velocity
    if ((current >= previous && current >= next) || (current <= previous && current <= next)) {
      extremumDates.push(velocities[i]!.date)
    }
  }
  const biased: Date[] = []
  for (const extremum of extremumDates) {
    for (const offsetDays of [-3, -1, 0, 1, 3]) {
      biased.push(new Date(extremum.getTime() + offsetDays * DAY_MS))
    }
  }
  return biased
}

const KNOWN_ECLIPSE_INSTANTS = [
  new Date('2025-03-29T10:58:49.125Z'),
  new Date('2026-03-03T11:39:55.785Z'),
]

const eclipseBiasedDates = (): Date[] => {
  const biased: Date[] = []
  for (const eclipse of KNOWN_ECLIPSE_INSTANTS) {
    for (const offsetDays of [-7, -3, -1, 0, 1, 3, 7]) {
      biased.push(new Date(eclipse.getTime() + offsetDays * DAY_MS))
    }
  }
  return biased
}

describe('[sunEclipticLongitudeDeg / moonEclipticLongitudeDeg] parity with the getTransitSnapshot-derived elongation', () => {
  it('Given 500 dates spread uniformly across 2015-2030, the fast elongation should stay within tolerance', () => {
    expect(worstDisagreementOver(uniformSampleDates(500))).toBeLessThanOrEqual(TOLERANCE_DEG)
  })

  it(
    'Given dates biased toward lunar perigee and apogee, where the abridged series is weakest, the fast elongation should stay within tolerance',
    () => {
      expect(worstDisagreementOver(perigeeApogeeBiasedDates())).toBeLessThanOrEqual(TOLERANCE_DEG)
    },
    20_000,
  )

  it('Given dates within a week of real historical eclipses, the fast elongation should stay within tolerance', () => {
    expect(worstDisagreementOver(eclipseBiasedDates())).toBeLessThanOrEqual(TOLERANCE_DEG)
  })
})
