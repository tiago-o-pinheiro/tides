import { HYPOTHESIS_DEFAULTS } from './hypothesis-defaults'
import type { Hypothesis, HypothesisStatus, LogOddsConfidence, UserVerdict } from './types'

export const statusOf = (
  hypothesis: Pick<Hypothesis, 'expiredAt' | 'recordedAt'>,
  verdict: UserVerdict,
): HypothesisStatus => {
  if (verdict.verdict === 'reject') return 'rejected_by_user'
  if (hypothesis.expiredAt !== null) return 'expired'
  if (verdict.verdict === 'confirm' && Date.parse(verdict.at) >= Date.parse(hypothesis.recordedAt)) {
    return 'confirmed_by_user'
  }
  return 'unverified'
}

export const scoreHypothesis = (hypothesis: Hypothesis, verdict: UserVerdict): LogOddsConfidence => {
  const { prior: priorProbability, userConfirmWeight, conflictPenalty, ageRate, ageGraceDays, levels } = HYPOTHESIS_DEFAULTS
  const prior = Math.log(priorProbability / (1 - priorProbability))
  const evidence = hypothesis.evidence.reduce((total, item) => total + item.weight, 0)
  const user = statusOf(hypothesis, verdict) === 'confirmed_by_user' ? userConfirmWeight : 0
  const conflict = conflictPenalty * hypothesis.contradictions
  const age = ageRate * Math.max(0, hypothesis.unseenActiveDays - ageGraceDays)
  const logit = prior + evidence + user - conflict - age
  const probability = 1 / (1 + Math.exp(-logit))
  let level: LogOddsConfidence['level'] = 'low'
  if (probability >= levels.strong) level = 'strong'
  else if (probability >= levels.moderate) level = 'moderate'
  return { basis: 'log-odds', logit, probability, level, components: { prior, evidence, user, conflict, age } }
}
