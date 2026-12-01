import type { SeededRng } from './seeded-rng'
import { BLOCK_LENGTH, adaptiveBlockLengthForLabels, blockResample } from './block-resample'

// The floor below which no label series is usable at any block length. The
// effective minimum is higher whenever the labels are persistent, since the
// block a series earns has to fit into it twice — see permutationOneWay.
export const ONEWAY_MIN_N = BLOCK_LENGTH * 2

export interface CellSummary {
  label: string
  n: number
  mean: number
}

export interface OneWayEffect {
  epsilonSq: number
  cellSummaries: CellSummary[]
  grandMean: number
  cells: number
  n: number
}

export interface OneWayResult extends OneWayEffect {
  p: number
}

export const onewayEffect = (values: number[], labels: string[]): OneWayEffect | null => {
  const n = values.length
  if (labels.length !== n || n < 3) return null

  const groups = new Map<string, { sum: number; count: number }>()
  let grandSum = 0
  for (let i = 0; i < n; i++) {
    const label = labels[i]!
    const group = groups.get(label) ?? { sum: 0, count: 0 }
    group.sum += values[i]!
    group.count += 1
    groups.set(label, group)
    grandSum += values[i]!
  }
  const k = groups.size
  if (k < 2 || n - k < 1) return null

  const grandMean = grandSum / n
  let sst = 0
  for (const v of values) sst += (v - grandMean) * (v - grandMean)
  if (sst === 0) return null

  let ssb = 0
  const cellSummaries: CellSummary[] = []
  for (const [label, group] of groups) {
    const mean = group.sum / group.count
    ssb += group.count * (mean - grandMean) * (mean - grandMean)
    cellSummaries.push({ label, n: group.count, mean })
  }
  const msWithin = (sst - ssb) / (n - k)
  const epsilonSq = (ssb - (k - 1) * msWithin) / sst

  return { epsilonSq, cellSummaries, grandMean, cells: k, n }
}

export const permutationOneWay = (
  values: number[],
  labels: string[],
  rng: SeededRng,
  resamples = 1000,
): OneWayResult | null => {
  const n = values.length
  if (labels.length !== n || n < ONEWAY_MIN_N) return null
  // The two core one-way entries — pattern-daylight, pattern-weather-kind —
  // run on label series that persist strongly day to day: weather sits in one
  // kind for days, and a night check-in habit stays a night habit. A fixed
  // 7-day block leaves that persistence in the surrogates and inflates
  // type-I error badly (0.235 measured at n=120 against AR(1) mood at
  // phi=0.9, alpha=0.05); the block the series earns brings it to 0.090 at
  // unchanged power. This is the same correction the spearman and circular
  // paths already carry.
  const blockLength = adaptiveBlockLengthForLabels(labels)
  if (n < blockLength * 2) return null
  const observed = onewayEffect(values, labels)
  if (!observed) return null

  let extreme = 0
  let drawn = 0
  for (let r = 0; r < resamples; r++) {
    const surrogateLabels = blockResample(labels, rng, blockLength)
    if (!surrogateLabels) return null
    const nullEffect = onewayEffect(values, surrogateLabels)
    if (!nullEffect) continue
    drawn++
    if (nullEffect.epsilonSq >= observed.epsilonSq) extreme++
  }
  if (drawn === 0) return null

  return { ...observed, p: (1 + extreme) / (drawn + 1) }
}
