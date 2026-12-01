import { dayKeyToEpochDay, epochDayToDayKey } from '../local-day'
import type {
  AssociationObservation,
  ConfidenceLevel,
  EvidenceRef,
  LabelShiftObservation,
  ShiftObservation,
} from '../types'
import { applyClaims } from './apply-claims'
import type { DeriveHypothesesInput, Hypothesis, HypothesisClaim } from './types'

export const AS_OF = '2026-10-10T12:00:00.000Z'
export const AS_OF_DAY = '2026-10-10'
export const RECENT_AFTER = '2026-09-26T00:00:00.000Z'
export const MS_PER_DAY = 86_400_000

export const addDays = (dayKey: string, days: number): string => epochDayToDayKey(dayKeyToEpochDay(dayKey) + days)

export const isoDaysBefore = (iso: string, days: number): string => new Date(Date.parse(iso) - days * MS_PER_DAY).toISOString()

export const eventRefs = (ids: readonly string[]): EvidenceRef[] => ids.map((id) => ({ kind: 'event', id, role: 'recent' }))

export const entryIds = (count: number, start = 1): string[] => Array.from({ length: count }, (_, index) => `entry-${start + index}`)

const heuristicConfidence = (level: ConfidenceLevel): ShiftObservation['confidence'] => ({
  basis: 'heuristic',
  strength: level === 'strong' ? 0.8 : 0.5,
  level,
  components: { sampleAdequacy: 0.8, effect: 0.8, consistency: 0.8, recency: 0.8 },
})

export const shiftObservation = (
  overrides: Partial<{
    id: string
    signal: string
    direction: 'higher' | 'lower'
    level: ConfidenceLevel
    evidenceIds: readonly string[]
    recentAfter: string
  }> = {},
): ShiftObservation => {
  const { signal = 'mood.weight', direction = 'higher', level = 'strong', evidenceIds = entryIds(14), recentAfter = RECENT_AFTER } = overrides
  return {
    id: overrides.id ?? `shift:${signal}:${direction}:${recentAfter}`,
    type: 'shift',
    signal,
    direction,
    period: {
      recent: { after: recentAfter, through: AS_OF },
      baseline: { after: '2026-09-10T00:00:00.000Z', through: recentAfter },
    },
    confidence: heuristicConfidence(level),
    evidence: eventRefs(evidenceIds),
    stats: { recentMean: 4, baselineMean: 3, meanDelta: 1, cliffsDelta: 0.6, nRecent: 14, nBaseline: 16 },
  }
}

export const labelShiftObservation = (
  overrides: Partial<{ id: string; signal: string; label: string; direction: 'more' | 'less'; level: ConfidenceLevel; evidenceIds: readonly string[] }> = {},
): LabelShiftObservation => {
  const { signal = 'note.tag', label = 'work', direction = 'more', level = 'strong', evidenceIds = entryIds(8) } = overrides
  return {
    id: overrides.id ?? `label-shift:${signal}:${label}:${direction}:${RECENT_AFTER}`,
    type: 'label-shift',
    signal,
    label,
    direction,
    period: {
      recent: { after: RECENT_AFTER, through: AS_OF },
      baseline: { after: '2026-09-10T00:00:00.000Z', through: RECENT_AFTER },
    },
    confidence: heuristicConfidence(level),
    stats: { kR: 6, nR: 14, kB: 2, nB: 16, rateR: 0.43, rateB: 0.13, p: 0.02, q: 0.04 },
    evidence: eventRefs(evidenceIds),
  }
}

export const associationObservation = (
  overrides: Partial<{
    id: string
    test: string
    direction: 'higher' | 'lower'
    detail: string | null
    focusLabel: string | null
    evidenceIds: readonly string[]
  }> = {},
): AssociationObservation => {
  const { test = 'temperature.mood', direction = 'higher', detail = null, focusLabel = null, evidenceIds = entryIds(20) } = overrides
  const key = `association:${test}:${direction}${detail === null ? '' : `:${detail}`}`
  return {
    id: overrides.id ?? key,
    type: 'association',
    test,
    testKind: 'spearman',
    direction,
    detail,
    focusLabel,
    priority: 1,
    confidence: { basis: 'statistical', effectKind: 'rho', effect: 0.4, p: 0.001, q: 0.01, n: 60, halfSplit: { a: 0.35, b: 0.45 } },
    evidence: eventRefs(evidenceIds),
  }
}

export const record = (overrides: Partial<Hypothesis> = {}, claims: readonly HypothesisClaim[] = []): Hypothesis =>
  applyClaims(
    {
      id: 'shift:mood.weight:higher@2026-10-01T12:00:00.000Z',
      key: 'shift:mood.weight:higher',
      subject: 'shift:mood.weight',
      kind: 'shift',
      statementKey: 'hypothesis.shift.higher',
      params: { signal: 'mood.weight' },
      basedOn: ['shift:mood.weight:higher:2026-09-26T00:00:00.000Z'],
      evidence: [{ id: 'event:entry-1', weight: 0.5 }],
      confidence: {
        basis: 'log-odds',
        logit: 0,
        probability: 0.5,
        level: 'low',
        components: { prior: 0, evidence: 0, user: 0, conflict: 0, age: 0 },
      },
      support: 0.8,
      supportDay: '2026-10-01',
      unseenActiveDays: 0,
      contradictions: 0,
      validFrom: RECENT_AFTER,
      invalidAt: null,
      recordedAt: '2026-10-01T12:00:00.000Z',
      expiredAt: null,
      lastSeenAt: '2026-10-01T12:00:00.000Z',
      status: 'unverified',
      ...overrides,
    },
    claims,
  )

export const claim = (overrides: Partial<HypothesisClaim> = {}): HypothesisClaim => ({
  id: 'claim-1',
  hypothesisKey: 'shift:mood.weight:higher',
  verdict: 'confirm',
  at: '2026-10-05T12:00:00.000Z',
  actor: 'user',
  ...overrides,
})

export const deriveInput = (overrides: Partial<DeriveHypothesesInput> = {}): DeriveHypothesesInput => ({
  observations: [],
  previous: [],
  claims: [],
  asOf: AS_OF,
  asOfDay: AS_OF_DAY,
  activeDays: [],
  evaluatedKinds: ['shift', 'label-shift', 'association'],
  ...overrides,
})

export const deepFreeze = <T>(value: T): T => {
  if (typeof value === 'object' && value !== null && !Object.isFrozen(value)) {
    Object.freeze(value)
    for (const child of Object.values(value)) deepFreeze(child)
  }
  return value
}
