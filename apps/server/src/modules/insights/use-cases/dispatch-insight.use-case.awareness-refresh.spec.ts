import { describe, it, expect, vi, beforeEach } from 'vitest'

const moodGetUniqueMock = vi.fn()
const userGetUniqueMock = vi.fn()
const insightCreateMock = vi.fn()
const getInsightWithRetryMock = vi.fn()
const getMindsetMock = vi.fn()
const dispatchWeeklyMock = vi.fn()
const dispatchPatternMock = vi.fn()
const refreshAwarenessMock = vi.fn()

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

vi.mock('./dispatch-leaning-if-due.use-case', () => ({
  DispatchLeaningIfDueUseCase: class {
    execute = vi.fn(async () => undefined)
  },
}))

vi.mock('./resolve-moon-recurrence.use-case', () => ({
  ResolveMoonRecurrenceUseCase: class {
    execute = vi.fn(async () => undefined)
  },
}))

vi.mock('../../awareness/use-cases/refresh-awareness.use-case', async () => ({
  ...(await vi.importActual<typeof import('../../awareness/use-cases/refresh-awareness.use-case')>(
    '../../awareness/use-cases/refresh-awareness.use-case',
  )),
  RefreshAwarenessUseCase: class {
    execute = refreshAwarenessMock
  },
}))

const { DispatchInsightUseCase } = await import('./dispatch-insight.use-case')

const ENTRY = {
  id: 'entry-1',
  intensity: 3,
  moodSlot: 2,
  descriptor: 'sereno',
  reflection: 'a sentence',
  capturedAt: new Date('2026-08-14T19:00:00.000Z'),
  localDayKey: '2026-08-14',
  moonPhase: { phase: 'waxing-crescent', illumination: 0.3 },
  astroSnapshot: null,
  weatherSnapshot: null,
}

const dispatch = async (kind: 'reflection' | 'mindset' = 'reflection'): Promise<void> => {
  await new DispatchInsightUseCase().execute({ moodEntryId: 'entry-1', userId: 'user-1', kind })
}

beforeEach(() => {
  for (const mock of [moodGetUniqueMock, userGetUniqueMock, insightCreateMock, getInsightWithRetryMock, getMindsetMock, dispatchWeeklyMock, dispatchPatternMock, refreshAwarenessMock]) {
    mock.mockReset()
  }
  userGetUniqueMock.mockResolvedValue({ language: 'es', isPremium: true, trialEndsAt: null, aiReflectionsEnabled: true })
  moodGetUniqueMock.mockResolvedValue(ENTRY)
  insightCreateMock.mockResolvedValue({ id: 'insight-1' })
  getInsightWithRetryMock.mockResolvedValue({ title: 'ai title', body: 'ai body' })
  getMindsetMock.mockResolvedValue({ title: 'ai mindset', body: 'ai mindset body' })
  dispatchWeeklyMock.mockResolvedValue(undefined)
  dispatchPatternMock.mockResolvedValue(undefined)
  refreshAwarenessMock.mockResolvedValue(undefined)
})

describe('[DispatchInsightUseCase] awareness refresh', () => {
  it('Given a written reflection, should refresh awareness for the entry local day after the pattern dispatch', async () => {
    await dispatch('reflection')

    expect(refreshAwarenessMock).toHaveBeenCalledTimes(1)
    expect(refreshAwarenessMock).toHaveBeenCalledWith(expect.objectContaining({ userId: 'user-1', localDay: '2026-08-14' }))
    expect(dispatchPatternMock.mock.invocationCallOrder[0]).toBeLessThan(refreshAwarenessMock.mock.invocationCallOrder[0]!)
  })

  it('Given an empty reflection, should refresh awareness on the mindset path too', async () => {
    moodGetUniqueMock.mockResolvedValue({ ...ENTRY, reflection: '' })

    await dispatch('mindset')

    expect(getMindsetMock).toHaveBeenCalledTimes(1)
    expect(refreshAwarenessMock).toHaveBeenCalledTimes(1)
  })

  it('Given an entry without a local day key, should fall back to the UTC date of its capture', async () => {
    moodGetUniqueMock.mockResolvedValue({ ...ENTRY, localDayKey: null })

    await dispatch()

    expect(refreshAwarenessMock).toHaveBeenCalledWith(expect.objectContaining({ localDay: '2026-08-14' }))
  })

  it('Given a safety-flagged entry, should not refresh awareness', async () => {
    moodGetUniqueMock.mockResolvedValue({ ...ENTRY, safetyFlag: true })

    await dispatch()

    expect(refreshAwarenessMock).not.toHaveBeenCalled()
  })

  it('Given AI reflections are off, should not refresh from the insight dispatch', async () => {
    userGetUniqueMock.mockResolvedValue({ language: 'es', isPremium: true, trialEndsAt: null, aiReflectionsEnabled: false })

    await dispatch()

    expect(refreshAwarenessMock).not.toHaveBeenCalled()
  })

  it('Given the refresh rejects, should still settle without throwing', async () => {
    refreshAwarenessMock.mockRejectedValue(new Error('boom'))

    await expect(dispatch()).resolves.toBeUndefined()
  })
})
