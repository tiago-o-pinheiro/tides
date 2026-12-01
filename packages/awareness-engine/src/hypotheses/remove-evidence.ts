import { applyClaims } from './apply-claims'
import { sortHypotheses } from './derive-hypotheses'
import type { Hypothesis, RemoveEvidenceInput, RemoveEvidenceResult } from './types'

export const removeEvidence = (input: RemoveEvidenceInput): RemoveEvidenceResult => {
  const { hypotheses, evidenceIds, claims } = input
  const doomed = new Set(evidenceIds)
  const removedIds: string[] = []
  const survivors: Hypothesis[] = []
  for (const hypothesis of hypotheses) {
    const remaining = hypothesis.evidence.filter((item) => !doomed.has(item.id))
    if (remaining.length === hypothesis.evidence.length) {
      survivors.push(hypothesis)
    } else if (remaining.length === 0) {
      removedIds.push(hypothesis.id)
    } else {
      survivors.push(applyClaims({ ...hypothesis, evidence: remaining }, claims))
    }
  }
  return { hypotheses: sortHypotheses(survivors), removedIds: removedIds.sort() }
}
