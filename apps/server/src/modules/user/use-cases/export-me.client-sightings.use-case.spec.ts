import { FormatRegistry } from '@sinclair/typebox'
import { beforeEach, describe, expect, it, vi } from 'vitest'

FormatRegistry.Set('date-time', (value) => /^\d{4}-\d{2}-\d{2}T/.test(value))
FormatRegistry.Set('date', (value) => /^\d{4}-\d{2}-\d{2}$/.test(value))
FormatRegistry.Set('email', (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))

const spies = vi.hoisted(() => ({ userGetUnique: vi.fn(), sightingGetMany: vi.fn() }))

vi.mock('../repositories/day-page-export.repository', () => ({
  DayPageExportRepository: class {
    loadLabels = async () => []
    loadThreadChoices = async () => []
    loadEntryReplies = async () => []
  },
}))
vi.mock('../../auth/repositories/client-sighting.repository', () => ({
  ClientSightingRepository: class {
    getMany = spies.sightingGetMany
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
    getMany = async () => []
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

const userRow = {
  id: 'user-1',
  email: 'someone@example.com',
  language: 'en',
  theme: 'dark',
  createdAt: new Date('2026-01-01T00:00:00Z'),
  aiReflectionsEnabled: true,
  resurfacingEnabled: true,
  dreamJournalEnabled: false,
  isPremium: false,
  trialEndsAt: null,
}

describe('[ExportMeUseCase] client sightings', () => {
  beforeEach(() => {
    spies.userGetUnique.mockReset().mockResolvedValue(userRow)
    spies.sightingGetMany.mockReset().mockResolvedValue([])
  })

  it('Given sightings on two platforms, should export each with its first and last moment', async () => {
    spies.sightingGetMany.mockResolvedValue([
      {
        platform: 'ios',
        appVersion: '1.1.0',
        firstSeenAt: new Date('2026-10-01T08:00:00.000Z'),
        lastSeenAt: new Date('2026-10-18T09:00:00.000Z'),
      },
      {
        platform: 'android',
        appVersion: '1.0.4',
        firstSeenAt: new Date('2026-09-01T08:00:00.000Z'),
        lastSeenAt: new Date('2026-09-30T21:00:00.000Z'),
      },
    ])

    const result = await new ExportMeUseCase().execute('user-1')

    expect(result.clientSightings).toEqual([
      {
        platform: 'ios',
        appVersion: '1.1.0',
        firstSeenAt: '2026-10-01T08:00:00.000Z',
        lastSeenAt: '2026-10-18T09:00:00.000Z',
      },
      {
        platform: 'android',
        appVersion: '1.0.4',
        firstSeenAt: '2026-09-01T08:00:00.000Z',
        lastSeenAt: '2026-09-30T21:00:00.000Z',
      },
    ])
  })

  it('Given the query, should read only the requesting user and only the four exported columns', async () => {
    await new ExportMeUseCase().execute('user-1')

    expect(spies.sightingGetMany).toHaveBeenCalledWith({
      where: { userId: 'user-1' },
      orderBy: [{ lastSeenAt: 'desc' }, { appVersion: 'desc' }],
      select: { platform: true, appVersion: true, firstSeenAt: true, lastSeenAt: true },
    })
  })

  it('Given no sightings, should export an empty list rather than omit the field', async () => {
    const result = await new ExportMeUseCase().execute('user-1')

    expect(result.clientSightings).toEqual([])
  })
})
