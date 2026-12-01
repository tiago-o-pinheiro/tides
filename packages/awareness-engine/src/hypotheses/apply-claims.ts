import { foldClaims } from './fold-claims'
import { scoreHypothesis, statusOf } from './score-hypothesis'
import type { Hypothesis, HypothesisClaim } from './types'

export const applyClaims = (hypothesis: Hypothesis, claims: readonly HypothesisClaim[]): Hypothesis => {
  const verdict = foldClaims(claims, hypothesis.key)
  return { ...hypothesis, status: statusOf(hypothesis, verdict), confidence: scoreHypothesis(hypothesis, verdict) }
}
