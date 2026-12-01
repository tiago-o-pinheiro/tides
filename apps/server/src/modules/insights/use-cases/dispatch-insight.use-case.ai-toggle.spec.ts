import { describe, it, expect, vi, beforeEach } from 'vitest'

const moodGetUniqueMock = vi.fn()
const userGetUniqueMock = vi.fn()
const insightCreateMock = vi.fn()
const getInsightWithRetryMock = vi.fn()
const getMindsetMock = vi.fn()
const dispatchWeeklyMock = vi.fn()
const dispatchPatternMock = vi.fn()

vi.mock('../../mood-entry/repositories/mood-entry.repository', () => ({
  MoodEntryRepository: class {
    getUnique = moodGetUniqueMock
  },
}))

vi.mock('../../auth/repositories/user.repository', () => ({
  UserRepository: class {
    getUnique = userGetUniqueMock
  },
}))

vi.mock('../repositories/insight-item.repository', () => ({
  InsightItemRepository: class {
    create = insightCreateMock
  },
}))

vi.mock('./_ai-retry', () => ({
  getInsightWithRetry: getInsightWithRetryMock,
  getAiResultWithRetry: (_label: string, attemptCall: () => Promise<unknown>) => attemptCall(),
}))

vi.mock('../../../services/ai/get-mindset', () => ({
  getMindset: getMindsetMock,
}))

vi.mock('../../../services/ai/canned-fallback', () => ({
  buildCannedFallback: () => ({ title: 'canned title', body: 'canned body' }),
}))

vi.mock('../../../services/ai/mindset-fallback', () => ({
  buildMindsetFallback: () => ({ title: 'canned mindset', body: 'canned mindset body' }),
}))

vi.mock('./dispatch-pattern-if-due.use-case', async () => ({
  ...(await vi.importActual<typeof import('./dispatch-pattern-if-due.use-case')>(
    './dispatch-pattern-if-due.use-case',
  )),
  DispatchPatternIfDueUseCase: class {
    execute = dispatchPatternMock
  },
}))

vi.mock('./dispatch-weekly-if-due.use-case', () => ({
  DispatchWeeklyIfDueUseCase: class {
    execute = dispatchWeeklyMock
  },
}))

const { DispatchInsightUseCase } = await import('./dispatch-insight.use-case')

const ENTRY = {
  id: 'entry-1',
  intensity: 3,
  moodSlot: 2,
  descriptor: 'sereno',
  reflection: 'the thing I did not want anyone to read',
  capturedAt: new Date('2026-08-14T19:00:00.000Z'),
  moonPhase: { phase: 'waxing-crescent', illumination: 0.3 },
  astroSnapshot: null,
  weatherSnapshot: null,
}

const dispatch = async (kind: 'reflection' | 'mindset' = 'reflection'): Promise<void> => {
  await new DispatchInsightUseCase().execute({
    moodEntryId: 'entry-1',
    userId: 'user-1',
    kind,
  })
}

const user = (overrides: Record<string, unknown> = {}): Record<string, unknown> => ({
  language: 'es',
  isPremium: true,
  trialEndsAt: null,
  aiReflectionsEnabled: true,
  ...overrides,
})

beforeEach(() => {
  moodGetUniqueMock.mockReset()
  userGetUniqueMock.mockReset()
  insightCreateMock.mockReset()
  getInsightWithRetryMock.mockReset()
  getMindsetMock.mockReset()
  dispatchWeeklyMock.mockReset()
  dispatchPatternMock.mockReset()

  moodGetUniqueMock.mockResolvedValue(ENTRY)
  insightCreateMock.mockResolvedValue({ id: 'insight-1' })
  getInsightWithRetryMock.mockResolvedValue({ title: 'ai title', body: 'ai body' })
  getMindsetMock.mockResolvedValue({ title: 'ai mindset', body: 'ai mindset body' })
  dispatchWeeklyMock.mockResolvedValue(undefined)
  dispatchPatternMock.mockResolvedValue(undefined)
})

describe('[DispatchInsightUseCase] the AI reflections toggle is honoured at the row', () => {
  it('Given a user who turned AI reflections off, should never load the entry or hand a daily prompt to the provider', async () => {
    userGetUniqueMock.mockResolvedValue(user({ aiReflectionsEnabled: false }))

    await dispatch()

    expect(moodGetUniqueMock).not.toHaveBeenCalled()
    expect(getInsightWithRetryMock).not.toHaveBeenCalled()
    expect(insightCreateMock).not.toHaveBeenCalled()
  })

  it('Given a user who turned AI reflections off and an empty reflection, should withhold the mindset path too', async () => {
    userGetUniqueMock.mockResolvedValue(user({ aiReflectionsEnabled: false }))

    await dispatch('mindset')

    expect(moodGetUniqueMock).not.toHaveBeenCalled()
    expect(getMindsetMock).not.toHaveBeenCalled()
    expect(insightCreateMock).not.toHaveBeenCalled()
  })

  it('Given a user who turned AI reflections off, should not reach the weekly dispatcher downstream either', async () => {
    userGetUniqueMock.mockResolvedValue(user({ aiReflectionsEnabled: false }))

    await dispatch()

    expect(dispatchWeeklyMock).not.toHaveBeenCalled()
  })

  it('Given the dispatch reads the user row, should select aiReflectionsEnabled so the guard has a value to read', async () => {
    userGetUniqueMock.mockResolvedValue(user())

    await dispatch()

    expect(userGetUniqueMock.mock.calls[0]?.[0]?.select).toMatchObject({
      aiReflectionsEnabled: true,
    })
  })

  it('Given a user row that cannot be found, should treat AI reflections as on, matching the column default', async () => {
    userGetUniqueMock.mockResolvedValue(null)

    await dispatch()

    expect(getInsightWithRetryMock).toHaveBeenCalledTimes(1)
  })

  it('Given a user who left AI reflections on, should compose the daily reflection as before', async () => {
    userGetUniqueMock.mockResolvedValue(user({ aiReflectionsEnabled: true }))

    await dispatch()

    expect(getInsightWithRetryMock).toHaveBeenCalledTimes(1)
    expect(insightCreateMock).toHaveBeenCalledTimes(1)
  })
})
