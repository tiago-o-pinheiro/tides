import type { SeededRng } from './seeded-rng'
import { adaptiveBlockLength, blockResample } from './block-resample'

export type PairedStatistic = (x: number[], y: number[]) => number | null

export interface BlockBootstrapResult {
  observed: number
  pValue: number
  signConsistency: number
  resamples: number
}

export const movingBlockBootstrap = (
  predictor: number[],
  outcome: number[],
  statistic: PairedStatistic,
  rng: SeededRng,
  resamples = 1000,
  blockLength = adaptiveBlockLength(predictor),
): BlockBootstrapResult | null => {
  const n = predictor.length
  if (outcome.length !== n) return null
  if (n < blockLength * 2) return null
  const observed = statistic(predictor, outcome)
  if (observed === null) return null

  let extreme = 0
  let sameSign = 0
  let drawn = 0
  const observedSign = Math.sign(observed)
  for (let r = 0; r < resamples; r++) {
    const surrogate = blockResample(predictor, rng, blockLength)
    if (!surrogate) return null
    const nullStat = statistic(surrogate, outcome)
    if (nullStat === null) continue
    drawn++
    if (Math.abs(nullStat) >= Math.abs(observed)) extreme++
    if (Math.sign(nullStat) === observedSign) sameSign++
  }
  if (drawn === 0) return null

  return {
    observed,
    pValue: (1 + extreme) / (drawn + 1),
    signConsistency: sameSign / drawn,
    resamples: drawn,
  }
}
