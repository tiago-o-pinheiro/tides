import type {
  AwarenessEvent,
  AwarenessRepository,
  Hypothesis,
  HypothesisClaim,
  OpportunityShow,
} from '@tides/awareness-engine'
import type { AwarenessOpportunityStore, OpportunityMark } from './repositories/awareness-opportunity.repository'
import type { AwarenessRetentionStore } from './repositories/awareness-retention.repository'
import { AWARENESS_CONSENT_VERSIONS, LEGAL_DOCUMENTS_VERSION, type Models } from '@tides/models'
import { isConsentEffective, type AwarenessConsentRecord } from './adapters/awareness-consent.adapter'
import type {
  AwarenessConsentGrant,
  AwarenessConsentSnapshot,
  AwarenessConsentStore,
} from './repositories/awareness-consent.repository'
import type {
  AwarenessStatePatch,
  AwarenessStateRecord,
  AwarenessStateStore,
} from './repositories/awareness-state.repository'

export const NOW = new Date('2026-10-18T12:00:00.000Z')
export const TODAY = '2026-10-18'
export const MS_PER_DAY = 86_400_000

export const isoDaysBefore = (days: number): string => new Date(NOW.getTime() - days * MS_PER_DAY).toISOString()

export const evidenceOf = (ids: readonly string[], weight: number): Hypothesis['evidence'] =>
  ids.map((id) => ({ id: `event:${id}`, weight }))

export const dayEvidenceOf = (days: readonly string[], weight: number): Hypothesis['evidence'] =>
  days.map((day) => ({ id: `day:${day}`, weight }))

export const hypothesis = (overrides: Partial<Hypothesis> = {}): Hypothesis => ({
  id: 'shift:mood.weight:higher@2026-09-28T12:00:00.000Z',
  key: 'shift:mood.weight:higher',
  subject: 'shift:mood.weight',
  kind: 'shift',
  statementKey: 'hypothesis.shift.higher',
  params: { signal: 'mood.weight' },
  basedOn: [],
  evidence: [
    { id: 'event:e1', weight: 0.7 },
    { id: 'event:e2', weight: 0.7 },
  ],
  confidence: {
    basis: 'log-odds',
    logit: 0.9,
    probability: 0.71,
    level: 'moderate',
    components: { prior: -0.85, evidence: 1.75, user: 0, conflict: 0, age: 0 },
  },
  support: 0.8,
  supportDay: TODAY,
  unseenActiveDays: 0,
  contradictions: 0,
  validFrom: '2026-09-20T00:00:00.000Z',
  invalidAt: null,
  recordedAt: isoDaysBefore(20),
  expiredAt: null,
  lastSeenAt: isoDaysBefore(1),
  status: 'unverified',
  ...overrides,
})

export const themeMoodHypothesis = (theme: string, overrides: Partial<Hypothesis> = {}): Hypothesis =>
  hypothesis({
    id: `association:label:memory.theme:${theme}:mood.weight:higher@${isoDaysBefore(5)}`,
    key: `association:label:memory.theme:${theme}:mood.weight:higher`,
    subject: `association:label:memory.theme:${theme}:mood.weight`,
    kind: 'association',
    statementKey: 'hypothesis.association.oneway.higher',
    params: { test: `label:memory.theme:${theme}:mood.weight`, focusLabel: 'with' },
    recordedAt: isoDaysBefore(5),
    ...overrides,
  })

export class FakeAwarenessRepository implements AwarenessRepository {
  hypotheses: Hypothesis[]
  claims: HypothesisClaim[]
  saved: { upserted: readonly Hypothesis[]; removedIds: readonly string[] }[] = []

  constructor(hypotheses: Hypothesis[] = [], claims: HypothesisClaim[] = []) {
    this.hypotheses = hypotheses
    this.claims = claims
  }

  loadHypotheses = async (): Promise<readonly Hypothesis[]> => this.hypotheses
  loadClaims = async (): Promise<readonly HypothesisClaim[]> => this.claims

  saveHypotheses = async (
    _userId: string,
    change: { readonly upserted: readonly Hypothesis[]; readonly removedIds: readonly string[] },
  ): Promise<void> => {
    this.saved.push(change)
    for (const record of change.upserted) {
      this.hypotheses = [...this.hypotheses.filter((held) => held.id !== record.id), record]
    }
  }

  appendClaim = async (_userId: string, claim: HypothesisClaim): Promise<void> => {
    this.claims = [...this.claims, claim]
  }
}

export class FakeAwarenessStates implements AwarenessStateStore {
  record: AwarenessStateRecord | null
  saves: AwarenessStatePatch[] = []

  constructor(record: Partial<AwarenessStateRecord> | null = null) {
    this.record =
      record === null
        ? null
        : { associationsRunDay: null, echoesDay: null, echoesKey: null, previousEchoesKey: null, updatedAt: NOW, ...record }
  }

  load = async (): Promise<AwarenessStateRecord | null> => this.record

  save = async (_userId: string, patch: AwarenessStatePatch): Promise<void> => {
    this.saves.push(patch)
    this.record = {
      associationsRunDay: null,
      echoesDay: null,
      echoesKey: null,
      previousEchoesKey: null,
      updatedAt: NOW,
      ...this.record,
      ...patch,
    }
  }
}

export const checkInEvent = (id: string, day: string, moodWeight: number): AwarenessEvent => ({
  id,
  at: `${day}T12:00:00.000Z`,
  kind: 'check-in',
  localDay: day,
  measures: { moodWeight },
  labels: { 'mood.word': [String(moodWeight)] },
})

export type FakeConsentSetup = {
  standing?: Models.AwarenessConsentStanding
  withdrawnAt?: Date | null
  version?: string
  locale?: string
  birthDate?: Date | null
  termsAcceptedVersion?: string | null
  introShownAt?: Date | null
}

export class FakeAwarenessConsents implements AwarenessConsentStore {
  record: AwarenessConsentRecord
  birthDate: Date | null
  termsAcceptedVersion: string | null
  grants: { grant: AwarenessConsentGrant; at: Date }[] = []
  withdrawals: Date[] = []
  introShownAt: Date | null
  introMarks: Date[] = []

  constructor(setup: FakeConsentSetup = {}) {
    const standing = setup.standing ?? 'granted'
    this.introShownAt = setup.introShownAt ?? null
    this.birthDate = setup.birthDate ?? null
    this.termsAcceptedVersion = setup.termsAcceptedVersion === undefined ? LEGAL_DOCUMENTS_VERSION : setup.termsAcceptedVersion
    this.record =
      standing === 'never-chosen'
        ? { standing, grantedAt: null, version: null, locale: null, withdrawnAt: null }
        : {
            standing,
            grantedAt: new Date('2026-10-01T00:00:00.000Z'),
            version: setup.version ?? AWARENESS_CONSENT_VERSIONS.en.version,
            locale: setup.locale ?? 'en',
            withdrawnAt: standing === 'withdrawn' ? (setup.withdrawnAt ?? NOW) : null,
          }
  }

  read = async (): Promise<AwarenessConsentSnapshot | null> => ({
    consent: this.record,
    birthDate: this.birthDate,
    termsAcceptedVersion: this.termsAcceptedVersion,
  })

  isEffective = async (_userId: string, now: Date): Promise<boolean> =>
    isConsentEffective(this.record, this.birthDate, now)

  grant = async (_userId: string, grant: AwarenessConsentGrant, now: Date): Promise<void> => {
    this.grants.push({ grant, at: now })
    this.introShownAt ??= now
    this.record = { standing: 'granted', grantedAt: now, version: grant.version, locale: grant.locale, withdrawnAt: null }
  }

  withdraw = async (_userId: string, now: Date): Promise<void> => {
    this.withdrawals.push(now)
    this.record = { ...this.record, standing: 'withdrawn', withdrawnAt: now }
  }

  markIntroShown = async (_userId: string, now: Date): Promise<void> => {
    this.introMarks.push(now)
    this.introShownAt ??= now
  }
}

export class FakeAwarenessOpportunities implements AwarenessOpportunityStore {
  rows: { key: string; type: OpportunityShow['type']; localDay: string; status: 'shown' | 'acted' }[]

  constructor(shows: readonly OpportunityShow[] = []) {
    this.rows = shows.map((show) => ({ ...show, status: 'shown' as const }))
  }

  loadAll = async (): Promise<never[]> => []

  loadShows = async (_userId: string, type: OpportunityShow['type'], sinceDay: string): Promise<OpportunityShow[]> =>
    this.rows.filter((row) => row.type === type && row.localDay >= sinceDay).map(({ key, localDay }) => ({ key, type, localDay }))

  recordShown = async (_userId: string, mark: OpportunityMark): Promise<void> => {
    const exists = this.rows.some((row) => row.type === mark.type && row.key === mark.key && row.localDay === mark.localDay)
    if (!exists) this.rows.push({ ...mark, status: 'shown' })
  }

  markActed = async (_userId: string, mark: OpportunityMark): Promise<void> => {
    for (const row of this.rows) {
      if (row.type === mark.type && row.key === mark.key && row.localDay === mark.localDay) row.status = 'acted'
    }
  }
}

export class FakeAwarenessRetention implements AwarenessRetentionStore {
  erased: string[] = []
  pruned: { userId: string; cutoff: Date }[] = []
  orphanPrunes: string[] = []
  eraseAll = async (userId: string): Promise<void> => {
    this.erased.push(userId)
  }
  pruneClosedBefore = async (userId: string, cutoff: Date): Promise<void> => {
    this.pruned.push({ userId, cutoff })
  }
  pruneOrphanedClaims = async (userId: string): Promise<void> => {
    this.orphanPrunes.push(userId)
  }
}

export const consentedOn = () => ({
  opportunities: new FakeAwarenessOpportunities(),
  consents: new FakeAwarenessConsents(),
  featureEnabled: () => true,
})

export const consentedOnForRefresh = () => ({
  consents: new FakeAwarenessConsents(),
  retention: new FakeAwarenessRetention(),
  featureEnabled: () => true,
})
