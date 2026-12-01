import type { Hypothesis, HypothesisClaim } from '../hypotheses/types'

export interface AwarenessRepository {
  loadHypotheses(userId: string): Promise<readonly Hypothesis[]>
  loadClaims(userId: string): Promise<readonly HypothesisClaim[]>
  saveHypotheses(
    userId: string,
    change: { readonly upserted: readonly Hypothesis[]; readonly removedIds: readonly string[] },
  ): Promise<void>
  appendClaim(userId: string, claim: HypothesisClaim): Promise<void>
}
