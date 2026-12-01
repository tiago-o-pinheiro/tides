import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

const insightGetOneMock = vi.fn()
const insightCreateMock = vi.fn()
const moodGetManyMock = vi.fn()
const userGetUniqueMock = vi.fn()
const getInsightWithRetryMock = vi.fn()

vi.mock('../repositories/insight-item.repository', () => ({
  InsightItemRepository: class {
    getOne = insightGetOneMock
    create = insightCreateMock
  },
}))

vi.mock('../../mood-entry/repositories/mood-entry.repository', () => ({
  MoodEntryRepository: class {
    getMany = moodGetManyMock
  },
}))

vi.mock('../../auth/repositories/user.repository', () => ({
  UserRepository: class {
    getUnique = userGetUniqueMock
  },
}))

vi.mock('./_ai-retry', () => ({
  getInsightWithRetry: getInsightWithRetryMock,
}))

const { DispatchWeeklyIfDueUseCase } = await import('./dispatch-weekly-if-due.use-case')
const { buildWeeklyPrompt } = await import('../../../services/ai/build-prompt')

const NOW = new Date('2026-07-22T10:00:00.000Z')

const input = () => ({
  userId: 'user-1',
  locale: 'es' as const,
  userContext: {
    natalChart: null,
    birthDate: null,
    birthTime: null,
    birthPlaceLat: null,
    birthPlaceLng: null,
  },
  isPremium: true,
  lens: 'gestalt' as const,
  locationLat: null,
  locationLng: null,
})

const entryRow = (overrides: Record<string, unknown> = {}) => ({
  id: 'entry-1',
  intensity: 3,
  moodSlot: 2,
  descriptor: 'steady',
  reflection: 'a quiet day',
  capturedAt: new Date('2026-07-15T09:00:00.000Z'),
  moonPhase: null,
  astroSnapshot: null,
  weatherSnapshot: null,
  ...overrides,
})

const moodLessRow = (overrides: Record<string, unknown> = {}) =>
  entryRow({ moodSlot: null, descriptor: '', intensity: 3, reflection: 'Llamé a mi hermana.', ...overrides })

const storedContext = () => insightCreateMock.mock.calls[0]?.[0].data.contextJson

const weeklyPromptSentToModel = (): string =>
  buildWeeklyPrompt(getInsightWithRetryMock.mock.calls[0]?.[0].weekly)

describe('[DispatchWeeklyIfDueUseCase] a week holding an entry kept with no mood', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(NOW)
    insightGetOneMock.mockReset()
    insightCreateMock.mockReset()
    moodGetManyMock.mockReset()
    userGetUniqueMock.mockReset()
    getInsightWithRetryMock.mockReset()
    insightGetOneMock.mockResolvedValue(null)
    userGetUniqueMock.mockResolvedValue({ aiReflectionsEnabled: true })
    insightCreateMock.mockResolvedValue({ id: 'weekly-1' })
    getInsightWithRetryMock.mockResolvedValue({ title: 'La semana', body: 'Cuerpo' })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given a mood-less entry beside one with a mood, should average only the degree that was chosen', async () => {
    moodGetManyMock.mockResolvedValue([
      moodLessRow({ id: 'b', capturedAt: new Date('2026-07-17T09:00:00.000Z') }),
      entryRow({ id: 'a', intensity: 5, moodSlot: 4, descriptor: 'low', capturedAt: new Date('2026-07-15T09:00:00.000Z') }),
    ])

    await new DispatchWeeklyIfDueUseCase().execute(input())

    expect(storedContext()).toMatchObject({ avgIntensity: 5, avgValence: 4, entryCount: 2 })
    expect(weeklyPromptSentToModel()).toContain('Register: this was a week felt with full weight')
  })

  it('Given a mood-less entry, should hand the model its day and words with no degree and no empty word', async () => {
    moodGetManyMock.mockResolvedValue([
      moodLessRow({ id: 'b', capturedAt: new Date('2026-07-17T09:00:00.000Z') }),
      entryRow({ id: 'a', capturedAt: new Date('2026-07-15T09:00:00.000Z') }),
    ])

    await new DispatchWeeklyIfDueUseCase().execute(input())

    const prompt = weeklyPromptSentToModel()
    expect(prompt).toContain('  - 2026-07-17\n    reflection: "Llamé a mi hermana."')
    expect(prompt).toContain('  - 2026-07-15 | felt somewhat (3 of 5) | "steady"')
    expect(prompt).not.toContain('""')
  })

  it('Given a week where no entry holds a mood, should still ask for the one weekly reflection, with no degree and no register', async () => {
    moodGetManyMock.mockResolvedValue([
      moodLessRow({ id: 'b', capturedAt: new Date('2026-07-17T09:00:00.000Z') }),
      moodLessRow({ id: 'a', capturedAt: new Date('2026-07-15T09:00:00.000Z') }),
    ])

    await new DispatchWeeklyIfDueUseCase().execute(input())

    expect(getInsightWithRetryMock).toHaveBeenCalledTimes(1)
    expect(storedContext()).toMatchObject({ avgIntensity: null, avgValence: null, entryCount: 2 })
    expect(weeklyPromptSentToModel()).not.toContain('Register:')
    expect(weeklyPromptSentToModel()).not.toContain('of 5)')
  })

  it('Given a week of entries with a mood, should store the same averages as before', async () => {
    moodGetManyMock.mockResolvedValue([
      entryRow({ id: 'b', intensity: 4, moodSlot: 3, capturedAt: new Date('2026-07-17T09:00:00.000Z') }),
      entryRow({ id: 'a', intensity: 3, moodSlot: 2, capturedAt: new Date('2026-07-15T09:00:00.000Z') }),
    ])

    await new DispatchWeeklyIfDueUseCase().execute(input())

    expect(storedContext()).toMatchObject({ avgIntensity: 3.5, avgValence: 2.5 })
    expect(weeklyPromptSentToModel()).toContain('  - 2026-07-17 | felt a lot (4 of 5) | "steady"')
  })
})
