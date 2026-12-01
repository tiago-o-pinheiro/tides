import { FormatRegistry } from '@sinclair/typebox'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import Fastify from 'fastify'

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/
FormatRegistry.Set('date-time', (value) => ISO_DATE_TIME.test(value))
FormatRegistry.Set('date', (value) => /^\d{4}-\d{2}-\d{2}$/.test(value))
FormatRegistry.Set('email', (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))

const spies = vi.hoisted(() => ({
  userGetUnique: vi.fn(),
  moodGetMany: vi.fn(),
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
const { ExportMeDto } = await import('../dtos/user.dtos')

const USER_ID = 'user-1'

const userRow = {
  id: USER_ID,
  email: 'someone@example.com',
  language: 'es',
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

const entryRow = (overrides: Record<string, unknown> = {}) => ({
  id: 'entry-1',
  userId: USER_ID,
  intensity: 3,
  moodSlot: 2,
  descriptor: 'steady',
  reflection: 'a calm day',
  capturedAt: new Date('2026-07-01T12:00:00.000Z'),
  moonPhase: { phase: 'waxing_gibbous', illumination: 0.7 },
  astroSnapshot: null,
  weatherSnapshot: null,
  safetyFlag: false,
  lightBucket: null,
  placeLabel: null,
  placeLat: null,
  placeLng: null,
  createdAt: new Date('2026-07-01T12:00:05.000Z'),
  updatedAt: new Date('2026-07-01T12:00:05.000Z'),
  ...overrides,
})

const moodLessRow = (overrides: Record<string, unknown> = {}) =>
  entryRow({ id: 'entry-2', moodSlot: null, descriptor: '', intensity: 3, reflection: 'Llamé a mi hermana.', ...overrides })

const EXPORTED_ENTRY_WITH_A_MOOD =
  '{"id":"entry-1","intensity":3,"descriptor":"steady","reflection":"a calm day",' +
  '"capturedAt":"2026-07-01T12:00:00.000Z","moonPhase":{"phase":"waxing_gibbous","illumination":0.7},' +
  '"astroSnapshot":null,"weather":null,"safetyFlag":false,"createdAt":"2026-07-01T12:00:05.000Z",' +
  '"updatedAt":"2026-07-01T12:00:05.000Z","lightBucket":null,"placeLabel":null,"placeLat":null,"placeLng":null}'

const SERIALIZED_ENTRY_WITH_A_MOOD =
  '{"id":"entry-1","intensity":3,"descriptor":"steady","reflection":"a calm day",' +
  '"capturedAt":"2026-07-01T12:00:00.000Z","moonPhase":{"phase":"waxing_gibbous","illumination":0.7},' +
  '"weather":null,"safetyFlag":false,"createdAt":"2026-07-01T12:00:05.000Z",' +
  '"updatedAt":"2026-07-01T12:00:05.000Z","astroSnapshot":null,"lightBucket":null,"placeLabel":null,"placeLat":null,"placeLng":null}'

describe('[ExportMeUseCase] an entry kept with no mood', () => {
  beforeEach(() => {
    spies.userGetUnique.mockReset().mockResolvedValue(userRow)
    spies.moodGetMany.mockReset()
  })

  it.each(['', '   '])(
    'Given words and no mood (descriptor %j), should export no degree and no word rather than a placeholder',
    async (descriptor) => {
      spies.moodGetMany.mockResolvedValue([moodLessRow({ descriptor })])

      const [entry] = (await new ExportMeUseCase().execute(USER_ID)).entries

      expect(entry).toMatchObject({ intensity: null, descriptor: null, reflection: 'Llamé a mi hermana.' })
    },
  )

  it('Given a mood-less entry beside one with a mood, should still count both as entries', async () => {
    spies.moodGetMany.mockResolvedValue([entryRow(), moodLessRow()])

    const result = await new ExportMeUseCase().execute(USER_ID)

    expect(result.user.entryCount).toBe(2)
    expect(result.entries.map((entry) => entry.intensity)).toEqual([3, null])
  })

  it('Given an older free word with no dial slot, should export the word and the degree that were chosen', async () => {
    spies.moodGetMany.mockResolvedValue([entryRow({ moodSlot: null, descriptor: 'inquieto', intensity: 4 })])

    const [entry] = (await new ExportMeUseCase().execute(USER_ID)).entries

    expect(entry).toMatchObject({ intensity: 4, descriptor: 'inquieto' })
  })

  it('Given an entry with a mood, should export the same bytes as before', async () => {
    spies.moodGetMany.mockResolvedValue([entryRow()])

    const [entry] = (await new ExportMeUseCase().execute(USER_ID)).entries

    expect(JSON.stringify(entry)).toBe(EXPORTED_ENTRY_WITH_A_MOOD)
  })

  it('Given the export route, should serialize the mood-less entry with null and the entry with a mood as before', async () => {
    spies.moodGetMany.mockResolvedValue([entryRow(), moodLessRow()])
    const app = Fastify()
    app.get('/export', { schema: ExportMeDto }, async () => new ExportMeUseCase().execute(USER_ID))

    const response = await app.inject({ method: 'GET', url: '/export' })
    const body = response.json() as { entries: Record<string, unknown>[] }

    expect(response.statusCode).toBe(200)
    expect(JSON.stringify(body.entries[0])).toBe(SERIALIZED_ENTRY_WITH_A_MOOD)
    expect(body.entries[1]).toMatchObject({ intensity: null, descriptor: null })
    await app.close()
  })
})
