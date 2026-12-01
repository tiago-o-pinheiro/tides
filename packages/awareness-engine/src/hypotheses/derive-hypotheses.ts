import { meetsLevel } from '../confidence/heuristic-confidence'
import type { ConfidenceLevel, Observation } from '../types'
import { applyClaims } from './apply-claims'
import { foldClaims } from './fold-claims'
import { HYPOTHESIS_DEFAULTS } from './hypothesis-defaults'
import { hypothesisKeyOf, hypothesisKindOf, hypothesisSubjectOf } from './hypothesis-key'
import { statusOf } from './score-hypothesis'
import { stepSupport } from './step-support'
import type {
  DeriveHypothesesInput,
  DeriveHypothesesResult,
  Hypothesis,
  HypothesisClaim,
  LogOddsConfidence,
  UserVerdict,
  WeightedEvidence,
} from './types'

type KeptObservation = {
  readonly observation: Observation
  readonly key: string
  readonly subject: string
  readonly evidenceIds: readonly string[]
}

const DAY_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const MS_PER_DAY = 86_400_000

const UNSCORED: LogOddsConfidence = {
  basis: 'log-odds',
  logit: 0,
  probability: 0.5,
  level: 'low',
  components: { prior: 0, evidence: 0, user: 0, conflict: 0, age: 0 },
}

const compareText = (a: string, b: string): number => {
  if (a < b) return -1
  return a > b ? 1 : 0
}

export const sortHypotheses = (hypotheses: readonly Hypothesis[]): Hypothesis[] =>
  [...hypotheses].sort((a, b) => {
    const byKey = compareText(a.key, b.key)
    if (byKey !== 0) return byKey
    const byRecordedAt = Date.parse(a.recordedAt) - Date.parse(b.recordedAt)
    if (byRecordedAt !== 0 && Number.isFinite(byRecordedAt)) return byRecordedAt
    return compareText(a.id, b.id)
  })

const observationLevel = (observation: Observation): ConfidenceLevel | 'statistical' =>
  observation.type === 'association' ? 'statistical' : observation.confidence.level

const qualifiesAt = (observation: Observation, minimum: ConfidenceLevel): boolean =>
  observation.type === 'association' || meetsLevel(observation.confidence, minimum)

const runWeight = (observation: Observation): number => {
  const { reliability, likelihoodRatio } = HYPOTHESIS_DEFAULTS
  const level = observationLevel(observation)
  const factor = level === 'statistical' ? reliability.statistical : reliability.heuristic
  return factor * Math.log(likelihoodRatio[level])
}

const recentStartOf = (observation: Observation, asOf: string): string =>
  observation.type === 'association' ? asOf : observation.period.recent.after

const statementOf = (observation: Observation): { statementKey: string; params: Record<string, string> } => {
  switch (observation.type) {
    case 'shift':
      return { statementKey: `hypothesis.shift.${observation.direction}`, params: { signal: observation.signal } }
    case 'label-shift':
      return {
        statementKey: `hypothesis.label-shift.${observation.direction}`,
        params: { signal: observation.signal, label: observation.label },
      }
    case 'association': {
      const params: Record<string, string> = { test: observation.test }
      if (observation.detail !== null) params.detail = observation.detail
      if (observation.focusLabel !== null) params.focusLabel = observation.focusLabel
      return { statementKey: `hypothesis.association.${observation.testKind}.${observation.direction}`, params }
    }
  }
}

const uniqueEvidenceIds = (observation: Observation): string[] =>
  [...new Set(observation.evidence.map((reference) => `${reference.kind}:${reference.id}`))].sort(compareText)

const addEvidence = (held: readonly WeightedEvidence[], kept: KeptObservation): WeightedEvidence[] => {
  if (kept.evidenceIds.length === 0) return [...held]
  const heldIds = new Set(held.map((item) => item.id))
  const share = runWeight(kept.observation) / kept.evidenceIds.length
  const added = kept.evidenceIds.filter((id) => !heldIds.has(id)).map((id) => ({ id, weight: share }))
  return [...held, ...added].sort((a, b) => compareText(a.id, b.id))
}

const appendBasedOn = (basedOn: readonly string[], observationId: string): string[] => {
  if (basedOn.includes(observationId)) return [...basedOn]
  return [...basedOn, observationId].slice(-HYPOTHESIS_DEFAULTS.basedOnCap)
}

const keepObservations = (
  observations: readonly Observation[],
  evaluatedKinds: ReadonlySet<string>,
): Map<string, KeptObservation> => {
  const kept = new Map<string, KeptObservation>()
  for (const observation of observations) {
    if (!evaluatedKinds.has(hypothesisKindOf(observation))) continue
    const candidate: KeptObservation = {
      observation,
      key: hypothesisKeyOf(observation),
      subject: hypothesisSubjectOf(observation),
      evidenceIds: uniqueEvidenceIds(observation),
    }
    const incumbent = kept.get(candidate.key)
    const wins =
      incumbent === undefined ||
      candidate.evidenceIds.length > incumbent.evidenceIds.length ||
      (candidate.evidenceIds.length === incumbent.evidenceIds.length &&
        observation.id < incumbent.observation.id)
    if (wins) kept.set(candidate.key, candidate)
  }
  return kept
}

const isLive = (hypothesis: Hypothesis): boolean =>
  hypothesis.expiredAt === null && hypothesis.status !== 'rejected_by_user'

const closeAt = (hypothesis: Hypothesis, asOf: string, invalidAt: string): Hypothesis => ({
  ...hypothesis,
  expiredAt: asOf,
  invalidAt,
})

const closeDuplicateLive = (hypotheses: readonly Hypothesis[], asOf: string): Hypothesis[] => {
  const winners = new Map<string, Hypothesis>()
  for (const hypothesis of hypotheses) {
    if (!isLive(hypothesis)) continue
    const incumbent = winners.get(hypothesis.key)
    if (incumbent === undefined) {
      winners.set(hypothesis.key, hypothesis)
      continue
    }
    const newer = Date.parse(hypothesis.recordedAt) - Date.parse(incumbent.recordedAt)
    if (newer > 0 || (newer === 0 && hypothesis.id > incumbent.id)) winners.set(hypothesis.key, hypothesis)
  }
  return hypotheses.map((hypothesis) =>
    isLive(hypothesis) && winners.get(hypothesis.key) !== hypothesis
      ? closeAt(hypothesis, asOf, hypothesis.lastSeenAt)
      : hypothesis,
  )
}

const updateLive = (
  hypothesis: Hypothesis,
  kept: ReadonlyMap<string, KeptObservation>,
  context: { readonly asOf: string; readonly asOfDay: string; readonly activeDays: readonly string[] },
): Hypothesis => {
  const { asOf, asOfDay, activeDays } = context
  const halfLifeDays =
    hypothesis.status === 'confirmed_by_user'
      ? HYPOTHESIS_DEFAULTS.confirmedHalfLifeDays
      : HYPOTHESIS_DEFAULTS.supportHalfLifeDays
  const step = (observed: boolean) =>
    stepSupport({ support: hypothesis.support, supportDay: hypothesis.supportDay, asOfDay, activeDays, observed, halfLifeDays })

  const contradicting = [...kept.values()]
    .filter(
      (candidate) =>
        candidate.subject === hypothesis.subject &&
        candidate.key !== hypothesis.key &&
        qualifiesAt(candidate.observation, HYPOTHESIS_DEFAULTS.minLevelToContradict),
    )
    .sort((a, b) => compareText(a.observation.id, b.observation.id))[0]
  if (contradicting !== undefined) {
    const stepped = step(false)
    return {
      ...hypothesis,
      support: stepped.support,
      supportDay: stepped.supportDay,
      unseenActiveDays: hypothesis.unseenActiveDays + stepped.steps,
      contradictions: hypothesis.contradictions + 1,
      invalidAt: recentStartOf(contradicting.observation, asOf),
      expiredAt: asOf,
    }
  }

  const observed = kept.get(hypothesis.key)
  if (observed !== undefined) {
    const stepped = step(true)
    return {
      ...hypothesis,
      support: stepped.support,
      supportDay: stepped.supportDay,
      evidence: addEvidence(hypothesis.evidence, observed),
      basedOn: appendBasedOn(hypothesis.basedOn, observed.observation.id),
      lastSeenAt: asOf,
      unseenActiveDays: 0,
    }
  }

  const stepped = step(false)
  const advanced: Hypothesis = {
    ...hypothesis,
    support: stepped.support,
    supportDay: stepped.supportDay,
    unseenActiveDays: hypothesis.unseenActiveDays + stepped.steps,
  }
  const staleForMs = Date.parse(asOf) - Date.parse(hypothesis.lastSeenAt)
  const tooOld = staleForMs > HYPOTHESIS_DEFAULTS.historicalCapDays * MS_PER_DAY
  if (advanced.support < HYPOTHESIS_DEFAULTS.expireBelow || tooOld) {
    return closeAt(advanced, asOf, hypothesis.lastSeenAt)
  }
  return advanced
}

const createFrom = (kept: KeptObservation, asOf: string, asOfDay: string): Hypothesis => {
  const { observation, key, subject } = kept
  const level = observationLevel(observation)
  const { initialSupport } = HYPOTHESIS_DEFAULTS
  return {
    id: `${key}@${asOf}`,
    key,
    subject,
    kind: hypothesisKindOf(observation),
    ...statementOf(observation),
    basedOn: [observation.id],
    evidence: addEvidence([], kept),
    confidence: UNSCORED,
    support: level === 'low' ? initialSupport.moderate : initialSupport[level],
    supportDay: asOfDay,
    unseenActiveDays: 0,
    contradictions: 0,
    validFrom: recentStartOf(observation, asOf),
    invalidAt: null,
    recordedAt: asOf,
    expiredAt: null,
    lastSeenAt: asOf,
    status: 'unverified',
  }
}

const memoizedVerdicts = (claims: readonly HypothesisClaim[]) => {
  const cache = new Map<string, UserVerdict>()
  return (key: string): UserVerdict => {
    const cached = cache.get(key)
    if (cached !== undefined) return cached
    const folded = foldClaims(claims, key)
    cache.set(key, folded)
    return folded
  }
}

export const deriveHypotheses = (input: DeriveHypothesesInput): DeriveHypothesesResult => {
  const { observations, previous, claims, asOf, asOfDay, activeDays, evaluatedKinds } = input
  if (!Number.isFinite(Date.parse(asOf)) || !DAY_KEY_PATTERN.test(asOfDay)) {
    return { hypotheses: sortHypotheses(previous) }
  }

  const evaluated = new Set<string>(evaluatedKinds)
  const kept = keepObservations(observations, evaluated)
  const verdictFor = memoizedVerdicts(claims)

  const withStatus = previous.map((hypothesis) => ({
    ...hypothesis,
    status: statusOf(hypothesis, verdictFor(hypothesis.key)),
  }))
  const deduplicated = closeDuplicateLive(withStatus, asOf)

  const updated = deduplicated.map((hypothesis) =>
    isLive(hypothesis) && evaluated.has(hypothesis.kind)
      ? updateLive(hypothesis, kept, { asOf, asOfDay, activeDays })
      : hypothesis,
  )

  const liveKeys = new Set(updated.filter(isLive).map((hypothesis) => hypothesis.key))
  const takenIds = new Set(updated.map((hypothesis) => hypothesis.id))
  const created = [...kept.values()]
    .filter(
      (candidate) =>
        qualifiesAt(candidate.observation, HYPOTHESIS_DEFAULTS.minLevelToCreate) &&
        verdictFor(candidate.key).verdict !== 'reject' &&
        !liveKeys.has(candidate.key) &&
        !takenIds.has(`${candidate.key}@${asOf}`),
    )
    .map((candidate) => createFrom(candidate, asOf, asOfDay))

  const scored = [...updated, ...created].map((hypothesis) => applyClaims(hypothesis, claims))
  return { hypotheses: sortHypotheses(scored) }
}
