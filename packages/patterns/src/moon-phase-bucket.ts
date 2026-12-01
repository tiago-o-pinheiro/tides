export const MOON_PHASE_BUCKET_CENTERS = {
  new: 0,
  waxing: Math.PI / 2,
  full: Math.PI,
  waning: (3 * Math.PI) / 2,
} as const

export type MoonPhaseBucket = keyof typeof MOON_PHASE_BUCKET_CENTERS

const TWO_PI = Math.PI * 2

const circularDistance = (a: number, b: number): number => {
  const raw = Math.abs(a - b) % TWO_PI
  return Math.min(raw, TWO_PI - raw)
}

export const moonPhaseBucket = (angle: number): MoonPhaseBucket => {
  const normalized = ((angle % TWO_PI) + TWO_PI) % TWO_PI
  let best: MoonPhaseBucket = 'new'
  let bestDistance = Number.POSITIVE_INFINITY
  for (const [bucket, center] of Object.entries(MOON_PHASE_BUCKET_CENTERS) as [MoonPhaseBucket, number][]) {
    const distance = circularDistance(normalized, center)
    if (distance < bestDistance) {
      best = bucket
      bestDistance = distance
    }
  }
  return best
}
