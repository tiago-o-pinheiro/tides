import { FormatRegistry } from '@sinclair/typebox'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Models } from '@tides/models'

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/
FormatRegistry.Set('date-time', (value) => ISO_DATE_TIME.test(value))
FormatRegistry.Set('date', (value) => /^\d{4}-\d{2}-\d{2}$/.test(value))
FormatRegistry.Set('email', (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))

const spies = vi.hoisted(() => ({
  userGetUnique: vi.fn(),
  moodGetMany: vi.fn(),
  dreamGetMany: vi.fn(),
  labels: vi.fn(),
}))

vi.mock('../repositories/day-page-export.repository', () => ({
  DayPageExportRepository: class {
    loadLabels = spies.labels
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
    getMany = spies.dreamGetMany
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
    loadAll = async () => []
  },
}))

vi.mock('../../awareness/repositories/awareness-state.repository', () => ({
  PrismaAwarenessStateRepository: class {
    load = async () => null
  },
}))

vi.mock('../../awareness/repositories/awareness.repository', () => ({
  PrismaAwarenessRepository: class {
    loadHypotheses = async () => []
    loadClaims = async () => []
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
  natalChart: null,
  name: null,
  onboardedAt: null,
  aiReflectionsEnabled: true,
  resurfacingEnabled: true,
  dreamJournalEnabled: false,
  isPremium: false,
  trialEndsAt: null,
}

const dreamRow = {
  id: 'dream-1',
  userId: USER_ID,
  localDayKey: '2026-10-09',
  capturedAt: new Date('2026-10-09T07:29:00.000Z'),
  moodSlot: 3,
  descriptor: 'calm',
  text: 'every door opens onto the sea',
  createdAt: new Date('2026-10-09T07:29:01.000Z'),
  updatedAt: new Date('2026-10-09T07:29:01.000Z'),
}

describe('[ExportMeUseCase] dreams', () => {
  beforeEach(() => {
    spies.labels.mockReset().mockResolvedValue([])
    spies.userGetUnique.mockReset().mockResolvedValue(userRow)
    spies.moodGetMany.mockReset().mockResolvedValue([])
    spies.dreamGetMany.mockReset().mockResolvedValue([dreamRow])
  })

  it('Given a kept dream, should export it whole, with its text', async () => {
    const result = await new ExportMeUseCase().execute(USER_ID)

    expect(result.dreams).toEqual([
      {
        id: 'dream-1', safetyFlag: null, screenedAt: null, memoryPromptVersion: null,
        localDayKey: '2026-10-09',
        capturedAt: '2026-10-09T07:29:00.000Z',
        moodSlot: 3,
        descriptor: 'calm',
        text: 'every door opens onto the sea',
        createdAt: '2026-10-09T07:29:01.000Z',
        updatedAt: '2026-10-09T07:29:01.000Z',
      },
    ])
    expect(spies.dreamGetMany).toHaveBeenCalledWith({
      where: { userId: USER_ID },
      orderBy: { localDayKey: 'desc' },
    })
  })

  it('Given the dream journal turned off, should still export the dreams already kept', async () => {
    const result = await new ExportMeUseCase().execute(USER_ID)

    expect(result.user.dreamJournalEnabled).toBe(false)
    expect(result.dreams).toHaveLength(1)
  })

  it('adds safety, provenance and corrections without changing the export version or prior keys', async () => {
    const time = dreamRow.createdAt
    spies.dreamGetMany.mockResolvedValue([{ ...dreamRow, safetyFlag: true, screenedAt: time,
      labelledTextHash: 'internal-hash', memoryPromptVersion: 'dream-v2-1:internal-hash' }])
    spies.labels.mockResolvedValue([{ kind: 'person', key: 'ana', display: 'Ana', createdAt: time, lastSeenAt: time, mentions: [],
      dreamMentions: [{ dreamEntryId: 'dream-1', mention: 'Ana', span: 'Ana was there.', capturedAt: time, removedAt: time, staleAt: null }] }])
    const result = await new ExportMeUseCase().execute(USER_ID)
    expect(result.version).toBe(2)
    expect(result.dreams[0]).toMatchObject({ safetyFlag: true, screenedAt: time.toISOString(), memoryPromptVersion: 'dream-v2-1' })
    expect(result.labels[0]!.dreamMentions).toEqual([{ dreamEntryId: 'dream-1', mention: 'Ana', span: 'Ana was there.',
      capturedAt: time.toISOString(), removed: true, removedAt: time.toISOString(), staleAt: null }])
    for (const key of ['user', 'entries', 'dreams', 'insights', 'memoryFacts', 'labels', 'threadChoices', 'entryReplies']) expect(result).toHaveProperty(key)
    expect(JSON.stringify(result)).not.toContain('internal-hash')
  })

  it('Given no dreams, should export an empty list rather than omit the key', async () => {
    spies.dreamGetMany.mockResolvedValue([])

    const result = await new ExportMeUseCase().execute(USER_ID)

    expect(result.dreams).toEqual([])
  })

  it('Given dreams in the export, should leave the moment entry shape exactly as 1.1 exported it', () => {
    expect(Object.keys(Models.ExportEntry.properties).sort()).toEqual(
      [
        'id',
        'intensity',
        'descriptor',
        'reflection',
        'capturedAt',
        'moonPhase',
        'weather',
        'astroSnapshot',
        'safetyFlag',
        'createdAt',
        'updatedAt',
        'lightBucket',
        'placeLabel',
        'placeLat',
        'placeLng',
      ].sort(),
    )
  })
})
