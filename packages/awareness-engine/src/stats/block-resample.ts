import type { SeededRng } from './seeded-rng'

export const BLOCK_LENGTH = 7

export const blockResampleIndices = (
  n: number,
  rng: SeededRng,
  blockLength = BLOCK_LENGTH,
  out: Int32Array = new Int32Array(n),
): Int32Array | null => {
  if (n < blockLength) return null
  const lastStart = n - blockLength
  let filled = 0
  while (filled < n) {
    const start = rng.nextInt(lastStart + 1)
    for (let i = 0; i < blockLength && filled < n; i++) out[filled++] = start + i
  }
  return out
}

export const blockResample = <T>(source: T[], rng: SeededRng, blockLength = BLOCK_LENGTH): T[] | null => {
  const n = source.length
  if (n < blockLength) return null
  const lastStart = n - blockLength
  const out: T[] = []
  while (out.length < n) {
    const start = rng.nextInt(lastStart + 1)
    for (let i = 0; i < blockLength && out.length < n; i++) out.push(source[start + i]!)
  }
  return out
}

// Sample lag-1 autocorrelation (phi-hat). Positive and near 1 for slowly-
// drifting series (daily temperature, pressure); near 0 for white noise.
export const lag1Autocorrelation = (series: number[]): number => {
  const n = series.length
  if (n < 3) return 0
  const mean = series.reduce((sum, value) => sum + value, 0) / n
  let numerator = 0
  let denominator = 0
  for (let i = 0; i < n; i++) {
    const deviation = series[i]! - mean
    denominator += deviation * deviation
    if (i > 0) numerator += deviation * (series[i - 1]! - mean)
  }
  if (denominator === 0) return 0
  return numerator / denominator
}

// A longer block preserves more of a series' own dependency structure under
// resampling, which is what keeps the null distribution honest. This ladder
// is deterministic (no fitted constants) and errs toward longer blocks as
// |phi| grows, since under-blocking (not over-blocking) is what inflates
// type-I error — see moving-block-bootstrap.spec.ts's phi=0.9 case, which
// pins that this ladder controls the false-positive rate a fixed block=7
// does not.
const AUTOCORRELATION_BLOCK_LADDER: ReadonlyArray<{ maxAbsPhi: number; blockLength: number }> = [
  { maxAbsPhi: 0.3, blockLength: BLOCK_LENGTH },
  { maxAbsPhi: 0.5, blockLength: 10 },
  { maxAbsPhi: 0.7, blockLength: 14 },
  { maxAbsPhi: 0.85, blockLength: 18 },
  { maxAbsPhi: 1, blockLength: 24 },
]

export const blockLengthForAutocorrelation = (phi: number): number => {
  const absPhi = Math.min(Math.abs(phi), 1)
  const rung = AUTOCORRELATION_BLOCK_LADDER.find((candidate) => absPhi <= candidate.maxAbsPhi)
  return (rung ?? AUTOCORRELATION_BLOCK_LADDER[AUTOCORRELATION_BLOCK_LADDER.length - 1]!).blockLength
}

export const adaptiveBlockLength = (series: number[], floorLength = BLOCK_LENGTH): number =>
  Math.max(floorLength, blockLengthForAutocorrelation(lag1Autocorrelation(series)))

// The categorical counterpart of lag1Autocorrelation, for series that carry no
// order (weather kind, day/night). It is the chance-corrected rate at which a
// day repeats the label of the day before: 0 when neighbouring days agree no
// more often than two independent draws would, 1 when the series never
// switches. That places it on the same scale the block ladder above already
// reads, so both paths answer "how much does yesterday tell me about today?"
// with one policy rather than two.
export const labelPersistence = (labels: string[]): number => {
  const n = labels.length
  if (n < 3) return 0
  const counts = new Map<string, number>()
  let adjacentAgreements = 0
  for (let i = 0; i < n; i++) {
    const label = labels[i]!
    counts.set(label, (counts.get(label) ?? 0) + 1)
    if (i > 0 && labels[i - 1] === label) adjacentAgreements += 1
  }
  const observedAgreement = adjacentAgreements / (n - 1)
  let chanceAgreement = 0
  for (const count of counts.values()) chanceAgreement += (count / n) * (count / n)
  if (chanceAgreement >= 1) return 0
  return (observedAgreement - chanceAgreement) / (1 - chanceAgreement)
}

export const adaptiveBlockLengthForLabels = (
  labels: string[],
  floorLength = BLOCK_LENGTH,
): number => Math.max(floorLength, blockLengthForAutocorrelation(labelPersistence(labels)))
