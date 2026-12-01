import type { ConfidenceLevel, Observation } from '../types'

export type HypothesisKind = 'shift' | 'label-shift' | 'association'
export type HypothesisStatus = 'unverified' | 'confirmed_by_user' | 'rejected_by_user' | 'expired'
export type ClaimVerdict = 'confirm' | 'reject' | 'undo'
export type HypothesisClaim = { readonly id: string; readonly hypothesisKey: string; readonly verdict: ClaimVerdict; readonly at: string; readonly actor: 'user' }
export type UserVerdict =
  | { readonly verdict: 'none' }
  | { readonly verdict: 'confirm' | 'reject'; readonly at: string; readonly claimId: string }
export type LogOddsComponents = { readonly prior: number; readonly evidence: number; readonly user: number; readonly conflict: number; readonly age: number }
export type LogOddsConfidence = { readonly basis: 'log-odds'; readonly logit: number; readonly probability: number; readonly level: ConfidenceLevel; readonly components: LogOddsComponents }
export type WeightedEvidence = { readonly id: string; readonly weight: number }
export type Hypothesis = {
  readonly id: string
  readonly key: string
  readonly subject: string
  readonly kind: HypothesisKind
  readonly statementKey: string
  readonly params: Readonly<Record<string, string>>
  readonly basedOn: readonly string[]
  readonly evidence: readonly WeightedEvidence[]
  readonly confidence: LogOddsConfidence
  readonly support: number
  readonly supportDay: string
  readonly unseenActiveDays: number
  readonly contradictions: number
  readonly validFrom: string
  readonly invalidAt: string | null
  readonly recordedAt: string
  readonly expiredAt: string | null
  readonly lastSeenAt: string
  readonly status: HypothesisStatus
}
export type DeriveHypothesesInput = {
  readonly observations: readonly Observation[]
  readonly previous: readonly Hypothesis[]
  readonly claims: readonly HypothesisClaim[]
  readonly asOf: string
  readonly asOfDay: string
  readonly activeDays: readonly string[]
  readonly evaluatedKinds: readonly HypothesisKind[]
}
export type DeriveHypothesesResult = { readonly hypotheses: readonly Hypothesis[] }
export type RemoveEvidenceInput = { readonly hypotheses: readonly Hypothesis[]; readonly evidenceIds: readonly string[]; readonly claims: readonly HypothesisClaim[] }
export type RemoveEvidenceResult = { readonly hypotheses: readonly Hypothesis[]; readonly removedIds: readonly string[] }
