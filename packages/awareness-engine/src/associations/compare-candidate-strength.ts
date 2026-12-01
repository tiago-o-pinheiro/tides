export interface RankedCandidate {
  readonly priority: number
  readonly q: number
  readonly id: string
}

// Total ordering, so a tie between two confirmed findings resolves rather
// than discarding both. The tiebreak is the q-value and never the effect:
// `rho`, `epsilonSq` and `r2` live on different scales and two equal-priority
// candidates need not share a `testKind`, whereas the BH-adjusted q is
// comparable across all three. `id` last keeps it deterministic.
export const compareCandidateStrength = (a: RankedCandidate, b: RankedCandidate): number => {
  if (a.priority !== b.priority) return b.priority - a.priority
  if (a.q !== b.q) return a.q - b.q
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0
}
