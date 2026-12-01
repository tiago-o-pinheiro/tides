import { adaptiveBlockLength, blockResampleIndices } from './block-resample'
import type { BlockBootstrapResult } from './moving-block-bootstrap'
import { averageRanks, pearson } from './ranks'
import type { SeededRng } from './seeded-rng'
import { spearman } from './spearman'

interface TieGroups {
  groupOf: Int32Array
  groupCount: number
}

const tieGroupsOf = (values: number[]): TieGroups => {
  const n = values.length
  const order = values.map((value, index) => ({ value, index }))
  order.sort((a, b) => a.value - b.value)
  const groupOf = new Int32Array(n)
  let groupCount = 0
  let i = 0
  while (i < n) {
    let j = i
    while (j + 1 < n && order[j + 1]!.value === order[i]!.value) j++
    for (let k = i; k <= j; k++) groupOf[order[k]!.index] = groupCount
    groupCount++
    i = j + 1
  }
  return { groupOf, groupCount }
}

export const spearmanBlockBootstrap = (
  predictor: number[],
  outcome: number[],
  rng: SeededRng,
  resamples = 1000,
  blockLength = adaptiveBlockLength(predictor),
): BlockBootstrapResult | null => {
  const n = predictor.length
  if (outcome.length !== n) return null
  if (n < blockLength * 2) return null
  const observed = spearman(predictor, outcome)
  if (observed === null) return null

  const outcomeRanks = averageRanks(outcome)
  const { groupOf, groupCount } = tieGroupsOf(predictor)
  const indices = new Int32Array(n)
  const groupCounts = new Int32Array(groupCount)
  const groupRanks = new Float64Array(groupCount)
  const surrogateRanks = new Float64Array(n)

  let extreme = 0
  let sameSign = 0
  let drawn = 0
  const observedSign = Math.sign(observed)
  for (let r = 0; r < resamples; r++) {
    if (!blockResampleIndices(n, rng, blockLength, indices)) return null
    groupCounts.fill(0)
    for (let k = 0; k < n; k++) groupCounts[groupOf[indices[k]!]!]!++
    let slot = 0
    for (let g = 0; g < groupCount; g++) {
      const members = groupCounts[g]!
      if (members > 0) groupRanks[g] = (slot + (slot + members - 1)) / 2 + 1
      slot += members
    }
    for (let k = 0; k < n; k++) surrogateRanks[k] = groupRanks[groupOf[indices[k]!]!]!
    const nullStat = pearson(surrogateRanks, outcomeRanks)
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
