import type { Prisma } from '@prisma/client'
import type {
  Hypothesis,
  HypothesisClaim,
  HypothesisKind,
  HypothesisStatus,
  LogOddsConfidence,
} from '@tides/awareness-engine'

export type HypothesisRow = {
  recordId: string
  key: string
  subject: string
  kind: string
  statementKey: string
  params: unknown
  basedOn: unknown
  confidence: unknown
  support: number
  supportDay: string
  unseenActiveDays: number
  contradictions: number
  status: string
  validFrom: Date
  invalidAt: Date | null
  recordedAt: Date
  expiredAt: Date | null
  lastSeenAt: Date
  evidence: readonly { evidenceId: string; weight: number }[]
}

export type HypothesisWriteRow = Omit<HypothesisRow, 'params' | 'basedOn' | 'confidence' | 'evidence'> & {
  userId: string
  params: Prisma.InputJsonValue
  basedOn: Prisma.InputJsonValue
  confidence: Prisma.InputJsonValue
}

export type ClaimRow = {
  id: string
  hypothesisKey: string
  verdict: string
  actor: string
  at: Date
}

export type ClaimWriteRow = ClaimRow & { userId: string }

const KINDS: readonly string[] = ['shift', 'label-shift', 'association']
const STATUSES: readonly string[] = ['unverified', 'confirmed_by_user', 'rejected_by_user', 'expired']
const VERDICTS: readonly string[] = ['confirm', 'reject', 'undo']
const LEVELS: readonly string[] = ['low', 'moderate', 'strong']

const isRecord = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value)

const isFiniteNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value)

const readParams = (value: unknown): Record<string, string> => {
  if (!isRecord(value)) return {}
  const params: Record<string, string> = {}
  for (const [name, entry] of Object.entries(value)) {
    if (typeof entry === 'string') params[name] = entry
  }
  return params
}

const readBasedOn = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((entry): entry is string => typeof entry === 'string') : []

const readConfidence = (value: unknown): LogOddsConfidence | null => {
  if (!isRecord(value) || value.basis !== 'log-odds') return null
  const { logit, probability, level, components } = value
  if (!isFiniteNumber(logit) || !isFiniteNumber(probability)) return null
  if (typeof level !== 'string' || !LEVELS.includes(level)) return null
  if (!isRecord(components)) return null
  const { prior, evidence, user, conflict, age } = components
  if (
    !isFiniteNumber(prior) ||
    !isFiniteNumber(evidence) ||
    !isFiniteNumber(user) ||
    !isFiniteNumber(conflict) ||
    !isFiniteNumber(age)
  ) {
    return null
  }
  return {
    basis: 'log-odds',
    logit,
    probability,
    level: level as LogOddsConfidence['level'],
    components: { prior, evidence, user, conflict, age },
  }
}

const toDate = (iso: string | null): Date | null => (iso === null ? null : new Date(iso))
const toIso = (date: Date | null): string | null => (date === null ? null : date.toISOString())

export const toHypothesisRow = (userId: string, hypothesis: Hypothesis): HypothesisWriteRow => ({
  userId,
  recordId: hypothesis.id,
  key: hypothesis.key,
  subject: hypothesis.subject,
  kind: hypothesis.kind,
  statementKey: hypothesis.statementKey,
  params: { ...hypothesis.params },
  basedOn: [...hypothesis.basedOn],
  confidence: {
    basis: hypothesis.confidence.basis,
    logit: hypothesis.confidence.logit,
    probability: hypothesis.confidence.probability,
    level: hypothesis.confidence.level,
    components: { ...hypothesis.confidence.components },
  },
  support: hypothesis.support,
  supportDay: hypothesis.supportDay,
  unseenActiveDays: hypothesis.unseenActiveDays,
  contradictions: hypothesis.contradictions,
  status: hypothesis.status,
  validFrom: new Date(hypothesis.validFrom),
  invalidAt: toDate(hypothesis.invalidAt),
  recordedAt: new Date(hypothesis.recordedAt),
  expiredAt: toDate(hypothesis.expiredAt),
  lastSeenAt: new Date(hypothesis.lastSeenAt),
})

export const fromHypothesisRow = (row: HypothesisRow): Hypothesis | null => {
  if (!KINDS.includes(row.kind) || !STATUSES.includes(row.status)) return null
  const confidence = readConfidence(row.confidence)
  if (confidence === null) return null
  const evidence = row.evidence
    .map((entry) => ({ id: entry.evidenceId, weight: entry.weight }))
    .sort((left, right) => (left.id < right.id ? -1 : left.id > right.id ? 1 : 0))
  return {
    id: row.recordId,
    key: row.key,
    subject: row.subject,
    kind: row.kind as HypothesisKind,
    statementKey: row.statementKey,
    params: readParams(row.params),
    basedOn: readBasedOn(row.basedOn),
    evidence,
    confidence,
    support: row.support,
    supportDay: row.supportDay,
    unseenActiveDays: row.unseenActiveDays,
    contradictions: row.contradictions,
    validFrom: row.validFrom.toISOString(),
    invalidAt: toIso(row.invalidAt),
    recordedAt: row.recordedAt.toISOString(),
    expiredAt: toIso(row.expiredAt),
    lastSeenAt: row.lastSeenAt.toISOString(),
    status: row.status as HypothesisStatus,
  }
}

export const toClaimRow = (userId: string, claim: HypothesisClaim): ClaimWriteRow => ({
  id: claim.id,
  userId,
  hypothesisKey: claim.hypothesisKey,
  verdict: claim.verdict,
  actor: claim.actor,
  at: new Date(claim.at),
})

export const fromClaimRow = (row: ClaimRow): HypothesisClaim | null => {
  if (!VERDICTS.includes(row.verdict) || row.actor !== 'user') return null
  return {
    id: row.id,
    hypothesisKey: row.hypothesisKey,
    verdict: row.verdict as HypothesisClaim['verdict'],
    at: row.at.toISOString(),
    actor: 'user',
  }
}
