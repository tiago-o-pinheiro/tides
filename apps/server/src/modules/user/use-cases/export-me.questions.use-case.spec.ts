import { FormatRegistry } from '@sinclair/typebox'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
FormatRegistry.Set('date-time', (value) => ISO_DATE_TIME.test(value))
FormatRegistry.Set('date', (value) => ISO_DATE.test(value))
FormatRegistry.Set('email', (value) => EMAIL.test(value))

const getUniqueSpy = vi.fn()
const getManySpy = vi.fn()
const memoryGetManySpy = vi.fn()
const questionSetForUserSpy = vi.fn()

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
    getUnique = getUniqueSpy
  },
}))

vi.mock('../../mood-entry/repositories/mood-entry.repository', () => ({
  MoodEntryInclude: { weatherSnapshot: true },
  MoodEntryRepository: class {
    getMany = getManySpy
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
    getMany = memoryGetManySpy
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
    forUser = questionSetForUserSpy
  },
}))

const { ExportMeUseCase } = await import('./export-me.use-case')

const USER_ID = 'user-test-id'

const baseUserRow = {
  id: USER_ID,
  email: 'user@example.com',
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
  isPremium: false,
  trialEndsAt: null as Date | null,
}

describe('[ExportMeUseCase] the questions on You', () => {
  beforeEach(() => {
    getUniqueSpy.mockReset().mockResolvedValue(baseUserRow)
    getManySpy.mockReset().mockResolvedValue([])
    memoryGetManySpy.mockReset().mockResolvedValue([])
    questionSetForUserSpy.mockReset().mockResolvedValue([])
  })

  it('Given a stored response, should export it with the item-set and consent versions and every answer as a string identifier', async () => {
    questionSetForUserSpy.mockResolvedValueOnce([
      {
        outcome: 'kept',
        itemSetVersion: 'items-1',
        consentVersion: 'consent-1',
        answers: [
          { itemId: 'tempo', kind: 'answered', optionId: 'slow-suited' },
          { itemId: 'weight', kind: 'passed' },
        ],
        createdAt: new Date('2026-07-01T12:00:00.000Z'),
      },
    ])

    const result = await new ExportMeUseCase().execute(USER_ID)

    expect(result.questionSetResponses).toEqual([
      {
        outcome: 'kept',
        itemSetVersion: 'items-1',
        consentVersion: 'consent-1',
        answers: [
          { itemId: 'tempo', kind: 'answered', optionId: 'slow-suited' },
          { itemId: 'weight', kind: 'passed' },
        ],
        createdAt: '2026-07-01T12:00:00.000Z',
      },
    ])
  })

  it('Given a user who was never asked, should export never-asked rather than flatten it into a refusal', async () => {
    const result = await new ExportMeUseCase().execute(USER_ID)

    expect(result.user).toMatchObject({
      questionsConsentStanding: 'never-asked',
      questionsConsentAt: null,
      questionsConsentVersion: null,
    })
  })

  it('Given a recorded consent, should export when it was given and which wording it named', async () => {
    getUniqueSpy.mockResolvedValue({
      ...baseUserRow,
      questionsConsentAt: new Date('2026-08-01T10:00:00.000Z'),
      questionsConsentVersion: 'consent:2',
      questionsConsentDecision: 'granted',
    })

    const result = await new ExportMeUseCase().execute(USER_ID)

    expect(result.user).toMatchObject({
      questionsConsentStanding: 'granted',
      questionsConsentAt: '2026-08-01T10:00:00.000Z',
      questionsConsentVersion: 'consent:2',
    })
  })

  it('Given a recorded refusal, should export it as a refusal — an exercised no is a stored fact about the person', async () => {
    getUniqueSpy.mockResolvedValue({
      ...baseUserRow,
      questionsConsentAt: new Date('2026-08-01T10:00:00.000Z'),
      questionsConsentVersion: 'consent:2',
      questionsConsentDecision: 'refused',
    })

    const result = await new ExportMeUseCase().execute(USER_ID)

    expect(result.user).toMatchObject({ questionsConsentStanding: 'refused' })
  })

  it('Given a legacy row whose outcome is not kept, should export the outcome it holds rather than narrowing it away', async () => {
    questionSetForUserSpy.mockResolvedValueOnce([
      {
        outcome: 'declined',
        itemSetVersion: 'items-1',
        consentVersion: 'consent-1',
        answers: [],
        createdAt: new Date('2026-07-01T12:00:00.000Z'),
      },
    ])

    const result = await new ExportMeUseCase().execute(USER_ID)

    expect(result.questionSetResponses[0]?.outcome).toBe('declined')
    expect(result.questionSetResponses[0]?.answers).toEqual([])
  })

  it('Given a user who never answered, should export an empty array rather than omitting the key', async () => {
    const result = await new ExportMeUseCase().execute(USER_ID)

    expect(result.questionSetResponses).toEqual([])
  })
})
