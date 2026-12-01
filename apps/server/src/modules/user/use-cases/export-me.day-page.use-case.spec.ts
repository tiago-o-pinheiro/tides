import { FormatRegistry } from '@sinclair/typebox'
import { beforeEach, describe, expect, it, vi } from 'vitest'

FormatRegistry.Set('date-time', (value) => !Number.isNaN(Date.parse(value)))
FormatRegistry.Set('date', (value) => /^\d{4}-\d{2}-\d{2}$/.test(value))
FormatRegistry.Set('email', (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))

const spies = vi.hoisted(() => ({
  userGetUnique: vi.fn(),
  moodGetMany: vi.fn(),
  loadLabels: vi.fn(),
  loadThreadChoices: vi.fn(),
  loadEntryReplies: vi.fn(),
}))

vi.mock('../repositories/day-page-export.repository', () => ({
  DayPageExportRepository: class {
    loadLabels = spies.loadLabels
    loadThreadChoices = spies.loadThreadChoices
    loadEntryReplies = spies.loadEntryReplies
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
const NEW_KEYS = ['labels', 'threadChoices', 'entryReplies']
const OLD_KEYS = [
  'exportedAt',
  'version',
  'user',
  'entries',
  'dreams',
  'essayStates',
  'insights',
  'memoryFacts',
  'questionSetResponses',
  'awarenessHypotheses',
  'awarenessClaims',
  'awarenessState',
  'awarenessOpportunities',
  'clientSightings',
  'fieldNotes',
]

const userRow = {
  id: USER_ID,
  email: 'someone@example.com',
  language: 'es',
  theme: 'dark',
  createdAt: new Date('2026-01-01T00:00:00Z'),
  aiReflectionsEnabled: true,
  resurfacingEnabled: true,
  dreamJournalEnabled: false,
  isPremium: false,
  trialEndsAt: null,
}

const at = (iso: string) => new Date(iso)

const withoutNewKeys = (exported: Record<string, unknown>) =>
  Object.fromEntries(Object.entries(exported).filter(([key]) => !NEW_KEYS.includes(key)))

describe('[ExportMeUseCase] day-page keys', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(at('2026-10-27T10:00:00Z'))
    spies.userGetUnique.mockReset().mockResolvedValue(userRow)
    spies.moodGetMany.mockReset().mockResolvedValue([])
    spies.loadLabels.mockReset().mockResolvedValue([])
    spies.loadThreadChoices.mockReset().mockResolvedValue([])
    spies.loadEntryReplies.mockReset().mockResolvedValue([])
  })

  it('Given a user with no day-page rows, should keep every old key and add the new ones as empty arrays', async () => {
    const exported = await new ExportMeUseCase().execute(USER_ID)

    expect(Object.keys(exported).slice(0, OLD_KEYS.length)).toEqual(OLD_KEYS)
    expect(exported.version).toBe(2)
    expect(exported).toMatchObject({ labels: [], threadChoices: [], entryReplies: [] })
  })

  it('Given day-page rows, should leave the old keys byte-identical to the export without them', async () => {
    const empty = await new ExportMeUseCase().execute(USER_ID)
    spies.loadEntryReplies.mockResolvedValue([
      {
        moodEntryId: 'entry-1',
        turn: 1,
        text: 'x',
        answer: null,
        answerSource: null,
        safetyFlag: false,
        createdAt: at('2026-10-27T09:00:00Z'),
        answeredAt: null,
      },
    ])
    const populated = await new ExportMeUseCase().execute(USER_ID)

    expect(JSON.stringify(withoutNewKeys(populated))).toBe(JSON.stringify(withoutNewKeys(empty)))
  })

  it('Given labels, threads and replies, should export them with her own words and the removed state', async () => {
    spies.loadLabels.mockResolvedValue([
      {
        kind: 'person',
        key: 'hermana',
        display: 'mi hermana',
        createdAt: at('2026-10-01T08:00:00Z'),
        lastSeenAt: at('2026-10-20T08:00:00Z'),
        mentions: [
          {
            moodEntryId: 'entry-1',
            mention: 'mi hermana',
            span: '12:22',
            capturedAt: at('2026-10-20T08:00:00Z'),
            removedAt: null,
          },
          {
            moodEntryId: 'entry-2',
            mention: 'Ana',
            span: '0:3',
            capturedAt: at('2026-10-10T08:00:00Z'),
            removedAt: at('2026-10-11T08:00:00Z'),
          },
        ],
      },
    ])
    spies.loadThreadChoices.mockResolvedValue([
      {
        moodEntryId: 'entry-1',
        label: 'el trabajo',
        chosenAt: at('2026-10-20T09:00:00Z'),
        declinedAt: null,
        droppedAt: null,
        resumedAt: at('2026-10-22T09:00:00Z'),
        resumedInEntryId: 'entry-3',
        createdAt: at('2026-10-20T08:30:00Z'),
      },
    ])
    spies.loadEntryReplies.mockResolvedValue([
      {
        moodEntryId: 'entry-1',
        turn: 1,
        text: 'Me cuesta dormir.',
        answer: 'Gracias por contarlo.',
        answerSource: 'ai',
        safetyFlag: true,
        createdAt: at('2026-10-20T09:00:00Z'),
        answeredAt: at('2026-10-20T09:00:04Z'),
      },
    ])

    const exported = await new ExportMeUseCase().execute(USER_ID)

    expect(exported.labels).toEqual([
      {
        kind: 'person', dreamMentions: [],
        key: 'hermana',
        display: 'mi hermana',
        createdAt: '2026-10-01T08:00:00.000Z',
        lastSeenAt: '2026-10-20T08:00:00.000Z',
        mentions: [
          {
            moodEntryId: 'entry-1',
            mention: 'mi hermana',
            span: '12:22',
            capturedAt: '2026-10-20T08:00:00.000Z',
            removed: false,
            removedAt: null,
          },
          {
            moodEntryId: 'entry-2',
            mention: 'Ana',
            span: '0:3',
            capturedAt: '2026-10-10T08:00:00.000Z',
            removed: true,
            removedAt: '2026-10-11T08:00:00.000Z',
          },
        ],
      },
    ])
    expect(exported.threadChoices).toEqual([
      {
        moodEntryId: 'entry-1',
        label: 'el trabajo',
        chosenAt: '2026-10-20T09:00:00.000Z',
        declinedAt: null,
        droppedAt: null,
        resumedAt: '2026-10-22T09:00:00.000Z',
        resumedInEntryId: 'entry-3',
        createdAt: '2026-10-20T08:30:00.000Z',
      },
    ])
    expect(exported.entryReplies).toEqual([
      {
        moodEntryId: 'entry-1',
        turn: 1,
        text: 'Me cuesta dormir.',
        answer: 'Gracias por contarlo.',
        answerSource: 'ai',
        safetyFlag: true,
        createdAt: '2026-10-20T09:00:00.000Z',
        answeredAt: '2026-10-20T09:00:04.000Z',
      },
    ])
  })
})
