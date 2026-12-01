import type { ConfidenceLevel } from '../types'
import type { Hypothesis, HypothesisKind } from './types'

export type SurfacingPolicy = {
  readonly minLevel: ConfidenceLevel
  readonly minHeldDays: Readonly<Partial<Record<HypothesisKind, number>>>
}
export type SurfacedState = 'unverified' | 'confirmed' | 'set-aside'
export type Surfaced = { readonly hypothesis: Hypothesis; readonly state: SurfacedState }

const MS_PER_DAY = 86_400_000
const LEVEL_RANK: Readonly<Record<ConfidenceLevel, number>> = { low: 0, moderate: 1, strong: 2 }

const compareText = (a: string, b: string): number => {
  if (a < b) return -1
  return a > b ? 1 : 0
}

const timeOf = (iso: string): number => {
  const time = Date.parse(iso)
  return Number.isFinite(time) ? time : Number.NEGATIVE_INFINITY
}

const isNewer = (candidate: Hypothesis, held: Hypothesis): boolean => {
  const byTime = timeOf(candidate.recordedAt) - timeOf(held.recordedAt)
  if (byTime !== 0 && !Number.isNaN(byTime)) return byTime > 0
  return compareText(candidate.id, held.id) > 0
}

const newestPerKey = (hypotheses: readonly Hypothesis[]): Hypothesis[] => {
  const newest = new Map<string, Hypothesis>()
  for (const hypothesis of hypotheses) {
    const held = newest.get(hypothesis.key)
    if (held === undefined || isNewer(hypothesis, held)) newest.set(hypothesis.key, hypothesis)
  }
  return [...newest.values()]
}

const isSurfaceable = (hypothesis: Hypothesis, asOfTime: number, policy: SurfacingPolicy): SurfacedState | null => {
  if (hypothesis.expiredAt !== null) return null
  if (hypothesis.status === 'confirmed_by_user') return 'confirmed'
  if (hypothesis.status !== 'unverified') return null
  if (LEVEL_RANK[hypothesis.confidence.level] < LEVEL_RANK[policy.minLevel]) return null
  const heldMs = (policy.minHeldDays[hypothesis.kind] ?? 0) * MS_PER_DAY
  return asOfTime - Date.parse(hypothesis.recordedAt) >= heldMs ? 'unverified' : null
}

export const selectSurfaced = (input: {
  readonly hypotheses: readonly Hypothesis[]
  readonly asOf: string
  readonly policy: SurfacingPolicy
}): { readonly shown: readonly Surfaced[]; readonly setAside: readonly Surfaced[] } => {
  const asOfTime = Date.parse(input.asOf)
  if (!Number.isFinite(asOfTime)) return { shown: [], setAside: [] }

  const shown: Surfaced[] = []
  const setAside: Surfaced[] = []
  for (const hypothesis of newestPerKey(input.hypotheses)) {
    if (hypothesis.status === 'rejected_by_user') {
      setAside.push({ hypothesis, state: 'set-aside' })
      continue
    }
    const state = isSurfaceable(hypothesis, asOfTime, input.policy)
    if (state !== null) shown.push({ hypothesis, state })
  }

  shown.sort(
    (a, b) =>
      b.hypothesis.confidence.probability - a.hypothesis.confidence.probability ||
      compareText(a.hypothesis.key, b.hypothesis.key),
  )
  setAside.sort(
    (a, b) =>
      timeOf(b.hypothesis.recordedAt) - timeOf(a.hypothesis.recordedAt) || compareText(a.hypothesis.key, b.hypothesis.key),
  )
  return { shown, setAside }
}
