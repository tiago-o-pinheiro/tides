import type { SeededRng } from '../stats/seeded-rng'

// Standard-normal cut points reproducing a plausible check-in mix over the
// five intensity slots (8% / 20% / 38% / 24% / 10%) — centre-heavy, mildly
// right-skewed, which is what a mood dial defaulting to the middle produces.
const INTENSITY_CUTS = [-1.4051, -0.5828, 0.4125, 1.2816] as const

// Day-to-day persistence of felt mood. Real mood is autocorrelated; a null
// built on white-noise mood would understate how often two persistent series
// line up by chance.
const MOOD_AUTOCORRELATION = 0.35

export const gaussian = (rng: SeededRng): number => {
  let u = 0
  while (u === 0) u = rng.next()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rng.next())
}

const toIntensity = (z: number): number => {
  let slot = 1
  for (const cut of INTENSITY_CUTS) if (z > cut) slot += 1
  return slot
}

export const autocorrelatedMood = (length: number, rng: SeededRng): number[] => {
  const innovationScale = Math.sqrt(1 - MOOD_AUTOCORRELATION * MOOD_AUTOCORRELATION)
  let latent = gaussian(rng)
  const series: number[] = []
  for (let i = 0; i < length; i += 1) {
    latent = MOOD_AUTOCORRELATION * latent + innovationScale * gaussian(rng)
    series.push(toIntensity(latent))
  }
  return series
}

export type NullMethod = 'shuffle' | 'circular-shift'

const shuffled = (series: number[], rng: SeededRng): number[] => {
  const out = [...series]
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = rng.nextInt(i + 1)
    const swap = out[i]!
    out[i] = out[j]!
    out[j] = swap
  }
  return out
}

// Preserves the mood series' own autocorrelation while destroying any
// alignment with the weather series — the stricter of the two nulls, and the
// one that matches how the engine's moving-block bootstrap expects the world
// to look.
const circularlyShifted = (series: number[], rng: SeededRng): number[] => {
  const n = series.length
  if (n < 3) return [...series]
  const low = Math.max(1, Math.floor(n * 0.15))
  const high = Math.max(low + 1, Math.ceil(n * 0.85))
  const shift = low + rng.nextInt(high - low)
  return series.map((_, index) => series[(index + shift) % n]!)
}

export const breakMoodWeatherLink = (
  series: number[],
  method: NullMethod,
  rng: SeededRng,
): number[] => (method === 'shuffle' ? shuffled(series, rng) : circularlyShifted(series, rng))
