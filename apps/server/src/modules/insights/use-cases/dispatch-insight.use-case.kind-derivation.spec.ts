import { describe, it, expect, vi, beforeEach } from 'vitest'

const moodGetUniqueMock = vi.fn()
const userGetUniqueMock = vi.fn()
const insightCreateMock = vi.fn()
const insightDeleteManyMock = vi.fn()
const getInsightWithRetryMock = vi.fn()
const getMindsetMock = vi.fn()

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
    deleteMany = insightDeleteManyMock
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
    execute = async () => undefined
  },
}))

vi.mock('./dispatch-weekly-if-due.use-case', () => ({
  DispatchWeeklyIfDueUseCase: class {
    execute = async () => undefined
  },
}))

const { DispatchInsightUseCase } = await import('./dispatch-insight.use-case')
const { RegenerateInsightUseCase } = await import('./regenerate-insight.use-case')

const FREE_USER = { language: 'en', isPremium: false, trialEndsAt: null }

const EMPTY_REFLECTION_ENTRY = {
  id: 'entry-empty',
  userId: 'user-1',
  intensity: 2,
  moodSlot: 1,
  descriptor: 'quiet',
  reflection: '   ',
  capturedAt: new Date('2026-08-14T19:00:00.000Z'),
  moonPhase: { phase: 'waxing-crescent', illumination: 0.3 },
  astroSnapshot: null,
  weatherSnapshot: null,
}

const WRITTEN_REFLECTION_ENTRY = {
  ...EMPTY_REFLECTION_ENTRY,
  id: 'entry-written',
  reflection: 'the day settled early',
}

beforeEach(() => {
  moodGetUniqueMock.mockReset()
  userGetUniqueMock.mockReset().mockResolvedValue(FREE_USER)
  insightCreateMock.mockReset().mockResolvedValue({ id: 'insight-1' })
  insightDeleteManyMock.mockReset().mockResolvedValue({ count: 1 })
  getInsightWithRetryMock.mockReset().mockResolvedValue({ title: 'ai title', body: 'ai body' })
  getMindsetMock.mockReset().mockResolvedValue({ title: 'ai mindset', body: 'ai mindset body' })
})

describe('[DispatchInsightUseCase] kind derivation when the caller omits kind', () => {
  it('Given an empty-reflection entry and no explicit kind, should route to the mindset path', async () => {
    moodGetUniqueMock.mockResolvedValue(EMPTY_REFLECTION_ENTRY)

    await new DispatchInsightUseCase().execute({
      moodEntryId: 'entry-empty',
      userId: 'user-1',
    })

    expect(getMindsetMock).toHaveBeenCalledTimes(1)
    expect(getInsightWithRetryMock).not.toHaveBeenCalled()
  })

  it('Given a written-reflection entry and no explicit kind, should route to the daily path', async () => {
    moodGetUniqueMock.mockResolvedValue(WRITTEN_REFLECTION_ENTRY)

    await new DispatchInsightUseCase().execute({
      moodEntryId: 'entry-written',
      userId: 'user-1',
    })

    expect(getInsightWithRetryMock).toHaveBeenCalledTimes(1)
    expect(getMindsetMock).not.toHaveBeenCalled()
  })

  it('Given a wordless reading asked for an entry that has words by the time it runs, should make no call and write no reading', async () => {
    moodGetUniqueMock.mockResolvedValue(WRITTEN_REFLECTION_ENTRY)

    await new DispatchInsightUseCase().execute({
      moodEntryId: 'entry-written',
      userId: 'user-1',
      kind: 'mindset',
    })

    expect(getMindsetMock).not.toHaveBeenCalled()
    expect(getInsightWithRetryMock).not.toHaveBeenCalled()
    expect(insightCreateMock).not.toHaveBeenCalled()
  })

  it('Given words that reach the entry while its wordless reading is being written, should drop that reading', async () => {
    moodGetUniqueMock
      .mockResolvedValueOnce(EMPTY_REFLECTION_ENTRY)
      .mockResolvedValue(WRITTEN_REFLECTION_ENTRY)

    await new DispatchInsightUseCase().execute({
      moodEntryId: 'entry-empty',
      userId: 'user-1',
      kind: 'mindset',
    })

    expect(getMindsetMock).toHaveBeenCalledTimes(1)
    expect(insightCreateMock).not.toHaveBeenCalled()
  })

  it('Given an entry still wordless when its wordless reading is written, should store it', async () => {
    moodGetUniqueMock.mockResolvedValue(EMPTY_REFLECTION_ENTRY)

    await new DispatchInsightUseCase().execute({
      moodEntryId: 'entry-empty',
      userId: 'user-1',
      kind: 'mindset',
    })

    expect(insightCreateMock).toHaveBeenCalledTimes(1)
  })

  it('Given regenerate of an empty-reflection entry, should route to dispatchMindset', async () => {
    moodGetUniqueMock.mockResolvedValue({
      ...EMPTY_REFLECTION_ENTRY,
      userId: 'user-1',
    })

    await new RegenerateInsightUseCase().execute('user-1', { moodEntryId: 'entry-empty' })
    await vi.waitFor(() => expect(getMindsetMock).toHaveBeenCalledTimes(1))

    expect(getInsightWithRetryMock).not.toHaveBeenCalled()
  })

  it('Given regenerate of a written-reflection entry, should route to dispatchDaily', async () => {
    moodGetUniqueMock.mockResolvedValue({
      ...WRITTEN_REFLECTION_ENTRY,
      userId: 'user-1',
    })

    await new RegenerateInsightUseCase().execute('user-1', { moodEntryId: 'entry-written' })
    await vi.waitFor(() => expect(getInsightWithRetryMock).toHaveBeenCalledTimes(1))

    expect(getMindsetMock).not.toHaveBeenCalled()
  })
})
