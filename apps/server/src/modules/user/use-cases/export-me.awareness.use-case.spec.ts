import { FormatRegistry } from '@sinclair/typebox'
import { Value } from '@sinclair/typebox/value'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Hypothesis, HypothesisClaim } from '@tides/awareness-engine'
import { Models } from '@tides/models'

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/
FormatRegistry.Set('date-time', (value) => ISO_DATE_TIME.test(value))
FormatRegistry.Set('date', (value) => /^\d{4}-\d{2}-\d{2}$/.test(value))
FormatRegistry.Set('email', (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))

const spies = vi.hoisted(() => ({
  userGetUnique: vi.fn(),
  moodGetMany: vi.fn(),
  loadHypotheses: vi.fn(),
  loadClaims: vi.fn(),
  loadState: vi.fn(),
  loadOpportunities: vi.fn(),
}))

vi.mock('../repositories/day-page-export.repository', () => ({
  DayPageExportRepository: class {
    loadLabels = async () => []
    loadThreadChoices = async () => []
    loadEntryReplies = async () => []
  },
}))
vi.mock('../../auth/repositories/client-sighting.repository', () => ({
  ClientSightingRepository: class {
    getMany = async () => []
  },
}))
vi.mock('../../auth/repositories/user.repository', () => ({
  UserRepository: class {
    getUnique = spies.userGetUnique
  },
}))

vi.mock('../../mood-entry/repositories/mood-entry.repository', () => ({
  MoodEntryInclude: { weatherSnapshot: true },
  MoodEntryRepository: class {
    getMany = spies.moodGetMany
  },
}))

vi.mock('../../dream-entry/repositories/dream-entry.repository', () => ({
  DreamEntryRepository: class {
    getMany = async () => []
  },
}))

vi.mock('../../essays/repositories/essay-state.repository', () => ({
  EssayStateRepository: class {
    getMany = async () => []
  },
}))

vi.mock('../../insights/repositories/user-memory-fact.repository', () => ({
  UserMemoryFactRepository: class {
    getMany = async () => []
  },
}))

vi.mock('../../insights/repositories/insight-item.repository', () => ({
  InsightItemRepository: class {
    getMany = async () => []
  },
}))

vi.mock('../../awareness/repositories/awareness-opportunity.repository', () => ({
  PrismaAwarenessOpportunityRepository: class {
    loadAll = spies.loadOpportunities
  },
}))

vi.mock('../../awareness/repositories/awareness-state.repository', () => ({
  PrismaAwarenessStateRepository: class {
    load = spies.loadState
  },
}))

vi.mock('../../awareness/repositories/awareness.repository', () => ({
  PrismaAwarenessRepository: class {
    loadHypotheses = spies.loadHypotheses
    loadClaims = spies.loadClaims
  },
}))

vi.mock('../../questions/repositories/question-set-response.repository', () => ({
  QuestionSetResponseRepository: class {
    forUser = async () => []
  },
}))

const { ExportMeUseCase } = await import('./export-me.use-case')

const USER_ID = 'user-1'

const userRow = {
  id: USER_ID,
  email: 'someone@example.com',
  language: 'en',
  theme: 'dark',
  createdAt: new Date('2026-01-01T00:00:00Z'),
  locationLabel: null,
  locationLat: null,
  locationLng: null,
  birthDate: null,
  birthTime: null,
  birthPlace: null,
  birthPlaceLat: null,
  birthPlaceLng: null,
  awarenessConsentGrantedAt: null,
  awarenessConsentVersion: null,
  awarenessConsentLocale: null,
  awarenessConsentWithdrawnAt: null,
  natalChart: null,
  name: null,
  onboardedAt: null,
  aiReflectionsEnabled: true,
  resurfacingEnabled: true,
  dreamJournalEnabled: false,
  isPremium: false,
  trialEndsAt: null,
}

const hypothesis: Hypothesis = {
  id: 'shift:mood.weight:higher@2026-10-10T08:00:00.000Z',
  key: 'shift:mood.weight:higher',
  subject: 'shift:mood.weight',
  kind: 'shift',
  statementKey: 'hypothesis.shift.higher',
  params: { signal: 'mood.weight' },
  basedOn: ['shift:mood.weight:higher:2026-10-10'],
  evidence: [
    { id: 'event:entry-1', weight: 0.1 },
    { id: 'event:entry-2', weight: 0.1 },
  ],
  confidence: {
    basis: 'log-odds',
    logit: 0.5861,
    probability: 0.6425,
    level: 'moderate',
    components: { prior: -0.8473, evidence: 1.4334, user: 0, conflict: 0, age: 0 },
  },
  support: 0.8,
  supportDay: '2026-10-10',
  unseenActiveDays: 0,
  contradictions: 0,
  validFrom: '2026-10-01T00:00:00.000Z',
  invalidAt: null,
  recordedAt: '2026-10-10T08:00:00.000Z',
  expiredAt: null,
  lastSeenAt: '2026-10-10T08:00:00.000Z',
  status: 'unverified',
}

const claims: HypothesisClaim[] = [
  { id: 'claim-1', hypothesisKey: hypothesis.key, verdict: 'confirm', at: '2026-10-11T09:00:00.000Z', actor: 'user' },
  { id: 'claim-2', hypothesisKey: hypothesis.key, verdict: 'undo', at: '2026-10-12T09:00:00.000Z', actor: 'user' },
]

describe('[ExportMeUseCase] awareness', () => {
  beforeEach(() => {
    spies.userGetUnique.mockReset().mockResolvedValue(userRow)
    spies.moodGetMany.mockReset().mockResolvedValue([])
    spies.loadHypotheses.mockReset().mockResolvedValue([hypothesis])
    spies.loadClaims.mockReset().mockResolvedValue(claims)
    spies.loadState.mockReset().mockResolvedValue(null)
    spies.loadOpportunities.mockReset().mockResolvedValue([])
  })

  it('Given one hypothesis and two claims, should export them with ISO instants', async () => {
    const result = await new ExportMeUseCase().execute(USER_ID)

    expect(result.awarenessHypotheses).toEqual([
      {
        key: 'shift:mood.weight:higher',
        kind: 'shift',
        statementKey: 'hypothesis.shift.higher',
        params: { signal: 'mood.weight' },
        status: 'unverified',
        level: 'moderate',
        probability: 0.6425,
        support: 0.8,
        validFrom: '2026-10-01T00:00:00.000Z',
        invalidAt: null,
        recordedAt: '2026-10-10T08:00:00.000Z',
        expiredAt: null,
        lastSeenAt: '2026-10-10T08:00:00.000Z',
        evidenceIds: ['event:entry-1', 'event:entry-2'],
        basedOn: ['shift:mood.weight:higher:2026-10-10'],
      },
    ])
    expect(result.awarenessClaims).toEqual([
      { hypothesisKey: 'shift:mood.weight:higher', verdict: 'confirm', actor: 'user', at: '2026-10-11T09:00:00.000Z' },
      { hypothesisKey: 'shift:mood.weight:higher', verdict: 'undo', actor: 'user', at: '2026-10-12T09:00:00.000Z' },
    ])
  })

  it('Given none, should export an empty list for each rather than omit the keys', async () => {
    spies.loadHypotheses.mockResolvedValue([])
    spies.loadClaims.mockResolvedValue([])

    const result = await new ExportMeUseCase().execute(USER_ID)

    expect(result.awarenessHypotheses).toEqual([])
    expect(result.awarenessClaims).toEqual([])
  })

  it('Given the awareness arrays, should still validate against the UserExport schema', async () => {
    const result = await new ExportMeUseCase().execute(USER_ID)

    expect(Value.Check(Models.UserExport, result)).toBe(true)
  })

  it('Given the awareness arrays, should leave the export version at 2', async () => {
    const result = await new ExportMeUseCase().execute(USER_ID)

    expect(result.version).toBe(2)
  })

  it('Given a stored awareness state, should export the pick bookkeeping with an ISO instant', async () => {
    spies.loadState.mockResolvedValue({
      associationsRunDay: '2026-10-11',
      echoesDay: '2026-10-18',
      echoesKey: 'shift:mood.weight:higher',
      previousEchoesKey: null,
      updatedAt: new Date('2026-10-18T09:00:00Z'),
    })

    const result = await new ExportMeUseCase().execute(USER_ID)

    expect(result.awarenessState).toEqual({
      associationsRunDay: '2026-10-11',
      echoesDay: '2026-10-18',
      echoesKey: 'shift:mood.weight:higher',
      previousEchoesKey: null,
      updatedAt: '2026-10-18T09:00:00.000Z',
    })
    expect(Value.Check(Models.UserExport, result)).toBe(true)
  })

  it('Given no awareness state, should export null rather than omit the key', async () => {
    const result = await new ExportMeUseCase().execute(USER_ID)

    expect(result.awarenessState).toBeNull()
  })

  it('Given stored opportunity rows, should export them with an ISO instant', async () => {
    spies.loadOpportunities.mockResolvedValue([
      {
        key: 'shift:mood.weight:higher',
        type: 'echoes_card',
        localDay: '2026-10-18',
        status: 'acted',
        createdAt: new Date('2026-10-18T09:00:00Z'),
      },
    ])

    const result = await new ExportMeUseCase().execute(USER_ID)

    expect(result.awarenessOpportunities).toEqual([
      {
        key: 'shift:mood.weight:higher',
        type: 'echoes_card',
        localDay: '2026-10-18',
        status: 'acted',
        createdAt: '2026-10-18T09:00:00.000Z',
      },
    ])
    expect(Value.Check(Models.UserExport, result)).toBe(true)
  })

  it('Given none, should export an empty opportunity list', async () => {
    const result = await new ExportMeUseCase().execute(USER_ID)

    expect(result.awarenessOpportunities).toEqual([])
  })

  it('Given a granted and later withdrawn consent, should export the whole record as ISO instants', async () => {
    spies.userGetUnique.mockResolvedValue({
      ...userRow,
      awarenessConsentGrantedAt: new Date('2026-09-01T10:00:00.000Z'),
      awarenessConsentVersion: 'awareness-consent:1',
      awarenessConsentLocale: 'es',
      awarenessConsentWithdrawnAt: new Date('2026-09-02T10:00:00.000Z'),
    })

    const result = await new ExportMeUseCase().execute(USER_ID)

    expect(result.user.awarenessConsent).toEqual({
      standing: 'withdrawn',
      grantedAt: '2026-09-01T10:00:00.000Z',
      version: 'awareness-consent:1',
      locale: 'es',
      withdrawnAt: '2026-09-02T10:00:00.000Z',
    })
    expect(Value.Check(Models.UserExport, result)).toBe(true)
  })

  it('Given a consent never chosen, should export the standing with null fields', async () => {
    const result = await new ExportMeUseCase().execute(USER_ID)

    expect(result.user.awarenessConsent).toEqual({
      standing: 'never-chosen',
      grantedAt: null,
      version: null,
      locale: null,
      withdrawnAt: null,
    })
  })

  it('Given the intro and Terms records, should export them as additive ISO fields', async () => {
    spies.userGetUnique.mockResolvedValue({
      ...userRow,
      awarenessIntroShownAt: new Date('2026-09-03T10:00:00.000Z'),
      termsAcceptedVersion: 'privacy:1.11|terms:1.6',
      termsAcceptedAt: new Date('2026-09-04T10:00:00.000Z'),
      termsDeclinedAt: new Date('2026-09-05T10:00:00.000Z'),
    })

    const result = await new ExportMeUseCase().execute(USER_ID)

    expect(result.user).toMatchObject({
      awarenessIntroShownAt: '2026-09-03T10:00:00.000Z',
      termsAcceptedVersion: 'privacy:1.11|terms:1.6',
      termsAcceptedAt: '2026-09-04T10:00:00.000Z',
      termsDeclinedAt: '2026-09-05T10:00:00.000Z',
    })
    expect(Value.Check(Models.UserExport, result)).toBe(true)
  })

  it('Given no records, should export the new fields as null', async () => {
    const result = await new ExportMeUseCase().execute(USER_ID)

    expect(result.user).toMatchObject({
      awarenessIntroShownAt: null,
      termsAcceptedVersion: null,
      termsAcceptedAt: null,
      termsDeclinedAt: null,
    })
  })
})
