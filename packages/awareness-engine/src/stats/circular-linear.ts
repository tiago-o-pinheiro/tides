import type { SeededRng } from './seeded-rng'
import { blockResample } from './block-resample'
import { olsFit } from './ols'

// The only `lunar: true, testKind: 'circular'` entry in the manifest is
// moon-phase angle, a 29.53-day sawtooth. A block bootstrap that resamples
// it in chunks of BLOCK_LENGTH (7) days destroys almost half a lunar quarter
// of that low-frequency structure per block boundary, which measurably
// inflates false positives (11.75% observed type-I at block=7 vs 4.75% at
// block=15 — see circular-linear.spec.ts's many-trial simulation). 15 days
// is roughly half a synodic month: long enough that each resampled block
// still carries a coherent arc of the cycle's local trend, short enough
// that a 120-190 day window still yields enough blocks to resample from.
export const LUNAR_BLOCK_LENGTH = 15
export const CIRCULAR_MIN_N = LUNAR_BLOCK_LENGTH * 2
const CIRCULAR_FIT_MIN_N = 5

export interface CircularFit {
  r2: number
  peakAngle: number
}

export interface CircularLinearResult extends CircularFit {
  p: number
  n: number
}

const TWO_PI = Math.PI * 2

const normalizeAngle = (angle: number): number => ((angle % TWO_PI) + TWO_PI) % TWO_PI

const fitOnComponents = (y: number[], sin: number[], cos: number[]): CircularFit | null => {
  const coefficients = olsFit(y, [sin, cos])
  if (!coefficients) return null
  const [intercept, bSin, bCos] = coefficients as [number, number, number]
  const n = y.length
  const grandMean = y.reduce((acc, v) => acc + v, 0) / n
  let ssRes = 0
  let ssTot = 0
  for (let i = 0; i < n; i++) {
    const fitted = intercept + bSin * sin[i]! + bCos * cos[i]!
    ssRes += (y[i]! - fitted) * (y[i]! - fitted)
    ssTot += (y[i]! - grandMean) * (y[i]! - grandMean)
  }
  if (ssTot === 0) return null
  return { r2: 1 - ssRes / ssTot, peakAngle: normalizeAngle(Math.atan2(bSin, bCos)) }
}

export const circularFit = (theta: number[], y: number[]): CircularFit | null => {
  const n = theta.length
  if (y.length !== n || n < CIRCULAR_FIT_MIN_N) return null
  return fitOnComponents(y, theta.map(Math.sin), theta.map(Math.cos))
}

export const circularLinear = (
  theta: number[],
  y: number[],
  rng: SeededRng,
  resamples = 1000,
  blockLength = LUNAR_BLOCK_LENGTH,
): CircularLinearResult | null => {
  const n = theta.length
  if (y.length !== n) return null
  if (n < blockLength * 2) return null

  const observed = fitOnComponents(y, theta.map(Math.sin), theta.map(Math.cos))
  if (!observed) return null

  let extreme = 0
  let drawn = 0
  for (let r = 0; r < resamples; r++) {
    const surrogateTheta = blockResample(theta, rng, blockLength)
    if (!surrogateTheta) return null
    const nullFit = fitOnComponents(y, surrogateTheta.map(Math.sin), surrogateTheta.map(Math.cos))
    if (!nullFit) continue
    drawn++
    if (nullFit.r2 >= observed.r2) extreme++
  }
  if (drawn === 0) return null

  return {
    r2: observed.r2,
    p: (1 + extreme) / (drawn + 1),
    peakAngle: observed.peakAngle,
    n,
  }
}
