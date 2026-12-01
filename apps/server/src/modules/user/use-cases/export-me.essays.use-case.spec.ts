import { FormatRegistry } from '@sinclair/typebox'
import { beforeEach, describe, expect, it, vi } from 'vitest'

FormatRegistry.Set('date-time', (value) => /^\d{4}-\d{2}-\d{2}T/.test(value))
FormatRegistry.Set('date', (value) => /^\d{4}-\d{2}-\d{2}$/.test(value))
FormatRegistry.Set('email', (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))

const spies = vi.hoisted(() => ({ userGetUnique: vi.fn(), essayGetMany: vi.fn() }))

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
    getMany = spies.essayGetMany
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

describe('[ExportMeUseCase] essay states', () => {
  beforeEach(() => {
    spies.userGetUnique.mockReset().mockResolvedValue(userRow)
    spies.essayGetMany.mockReset().mockResolvedValue([])
  })

  it('Given a pin and a dismissal, should export both with their moments', async () => {
    spies.essayGetMany.mockResolvedValue([
      { essayId: 'fixture-a', pinnedAt: new Date('2026-10-10T08:00:00.000Z'), dismissedAt: null },
      {
        essayId: 'fixture-b',
        pinnedAt: null,
        dismissedAt: new Date('2026-10-10T09:00:00.000Z'),
        releasedAt: new Date('2026-10-10T10:00:00.000Z'),
      },
    ])

    const result = await new ExportMeUseCase().execute('user-1')

    expect(result.essayStates).toEqual([
      {
        essayId: 'fixture-a',
        pinnedAt: '2026-10-10T08:00:00.000Z',
        dismissedAt: null,
        releasedAt: null,
      },
      {
        essayId: 'fixture-b',
        pinnedAt: null,
        dismissedAt: '2026-10-10T09:00:00.000Z',
        releasedAt: '2026-10-10T10:00:00.000Z',
      },
    ])
    expect(spies.essayGetMany).toHaveBeenCalledWith({
      where: { userId: 'user-1' },
      orderBy: { essayId: 'asc' },
    })
  })

  it('Given no essay state, should export an empty list rather than omit the key', async () => {
    const result = await new ExportMeUseCase().execute('user-1')
    expect(result.essayStates).toEqual([])
  })
})
