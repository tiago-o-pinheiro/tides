import { describe, it, expect, vi, beforeEach } from 'vitest'

const moodGetUniqueMock = vi.fn()
const userGetUniqueMock = vi.fn()
const insightCreateMock = vi.fn()
const getInsightWithRetryMock = vi.fn()
const getMindsetMock = vi.fn()
const assembleMemoryContextMock = vi.fn()
const getMemoryExtractionMock = vi.fn()
const memoryRecordMock = vi.fn()
const dispatchWeeklyExecuteMock = vi.fn()
const dispatchPatternExecuteMock = vi.fn()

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

vi.mock('../repositories/user-memory-fact.repository', () => ({
  UserMemoryFactRepository: class {
    recordWithoutRemovedThemes = memoryRecordMock
  },
}))

vi.mock('./assemble-memory-context', () => ({
  renderedThreadPhrases: () => [],
  assembleMemoryContext: assembleMemoryContextMock,
}))

vi.mock('../../../services/ai/get-memory-extraction', () => ({
  getMemoryExtraction: getMemoryExtractionMock,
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
    execute = dispatchPatternExecuteMock
  },
}))

vi.mock('./dispatch-weekly-if-due.use-case', () => ({
  DispatchWeeklyIfDueUseCase: class {
    execute = dispatchWeeklyExecuteMock
  },
}))

const { DispatchInsightUseCase } = await import('./dispatch-insight.use-case')

const ENTRY = {
  id: 'entry-1',
  intensity: 3,
  moodSlot: 2,
  descriptor: 'sereno',
  reflection: 'the day settled early',
  capturedAt: new Date('2026-08-14T19:00:00.000Z'),
  moonPhase: { phase: 'waxing-crescent', illumination: 0.3 },
  astroSnapshot: null,
  weatherSnapshot: null,
}

const FREE_USER = { language: 'en', isPremium: false, trialEndsAt: null, reflectionLens: 'cbt' }
const PREMIUM_USER = {
  language: 'en',
  isPremium: true,
  trialEndsAt: null,
  reflectionLens: 'neo-spiritual',
}

const dispatch = async (kind: 'reflection' | 'mindset' = 'reflection'): Promise<void> => {
  if (kind === 'mindset') moodGetUniqueMock.mockResolvedValue({ ...ENTRY, reflection: '' })
  await new DispatchInsightUseCase().execute({
    moodEntryId: 'entry-1',
    userId: 'user-1',
    kind,
  })
}

beforeEach(() => {
  moodGetUniqueMock.mockReset().mockResolvedValue(ENTRY)
  userGetUniqueMock.mockReset()
  insightCreateMock.mockReset().mockResolvedValue({ id: 'insight-1' })
  getInsightWithRetryMock.mockReset().mockResolvedValue({ title: 'ai title', body: 'ai body' })
  getMindsetMock.mockReset().mockResolvedValue({ title: 'ai mindset', body: 'ai mindset body' })
  assembleMemoryContextMock.mockReset().mockResolvedValue({ openThreads: [] })
  getMemoryExtractionMock.mockReset().mockResolvedValue({
    keywords: ['work'],
    moodSignal: 'steady-and-quiet',
    themes: ['work'],
    openThread: null,
  })
  memoryRecordMock.mockReset().mockImplementation(async (fact: unknown) => fact)
  dispatchWeeklyExecuteMock.mockReset().mockResolvedValue(undefined)
  dispatchPatternExecuteMock.mockReset().mockResolvedValue(undefined)
})

describe('[DispatchInsightUseCase] lens (Commit 2)', () => {
  it('Given a free user on cbt, should pass lens: cbt and no memory key — the point of the phase', async () => {
    userGetUniqueMock.mockResolvedValue(FREE_USER)

    await dispatch('reflection')

    const dailyInput = getInsightWithRetryMock.mock.calls[0]![0] as {
      lens?: string
      memory?: unknown
    }
    expect(dailyInput.lens).toBe('cbt')
    expect('memory' in dailyInput).toBe(false)
  })

  it('Given a free user on cbt whose AI call returns null, should store the canned insight without consulting a lens-aware builder for it', async () => {
    userGetUniqueMock.mockResolvedValue(FREE_USER)
    getInsightWithRetryMock.mockResolvedValue(null)

    await dispatch('reflection')

    expect(insightCreateMock).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ source: 'canned' }) }),
    )
  })

  it('Given a premium user on neo-spiritual, should carry the lens and no memory request on the daily input', async () => {
    userGetUniqueMock.mockResolvedValue(PREMIUM_USER)

    await dispatch('reflection')

    const dailyInput = getInsightWithRetryMock.mock.calls[0]![0] as Record<string, unknown>
    expect(dailyInput['lens']).toBe('neo-spiritual')
    expect('memory' in dailyInput).toBe(false)
  })

  it("Given a stored 'jungian' reflectionLens, should resolve and pass lens: gestalt", async () => {
    userGetUniqueMock.mockResolvedValue({ ...FREE_USER, reflectionLens: 'jungian' })

    await dispatch('reflection')

    const dailyInput = getInsightWithRetryMock.mock.calls[0]![0] as { lens?: string }
    expect(dailyInput.lens).toBe('gestalt')
  })

  it('Given a mindset dispatch, should pass no lens on the prompt input (brief §11.8)', async () => {
    userGetUniqueMock.mockResolvedValue(FREE_USER)

    await dispatch('mindset')

    const mindsetInput = getMindsetMock.mock.calls[0]![0] as Record<string, unknown>
    expect('lens' in mindsetInput).toBe(false)
  })

  it('Given a dispatch, dispatchWeeklyIfDue.execute should receive the same resolved lens', async () => {
    userGetUniqueMock.mockResolvedValue(FREE_USER)

    await dispatch('reflection')

    const weeklyInput = dispatchWeeklyExecuteMock.mock.calls[0]![0] as { lens?: string }
    expect(weeklyInput.lens).toBe('cbt')
  })

  it('Given a premium user on psychoanalysis with an extracted fact, should record the fact with lens: psychoanalysis', async () => {
    userGetUniqueMock.mockResolvedValue({ ...PREMIUM_USER, reflectionLens: 'psychoanalysis' })

    await dispatch('reflection')

    expect(memoryRecordMock).toHaveBeenCalledWith(
      expect.objectContaining({ lens: 'psychoanalysis' }),
    )
  })

  it('Given the default lens, should record the fact with lens: "gestalt" (a real string, never null)', async () => {
    userGetUniqueMock.mockResolvedValue({ ...PREMIUM_USER, reflectionLens: 'gestalt' })

    await dispatch('reflection')

    const call = memoryRecordMock.mock.calls[0]![0] as { lens: unknown }
    expect(call.lens).toBe('gestalt')
    expect(call.lens).not.toBeNull()
  })

  it('Given a premium mindset dispatch on neo-spiritual, should record lens alongside the moodSignal-only fact', async () => {
    userGetUniqueMock.mockResolvedValue(PREMIUM_USER)
    getMemoryExtractionMock.mockResolvedValue({ keywords: [], moodSignal: 'tender-and-open', themes: [], openThread: null })

    await dispatch('mindset')

    expect(memoryRecordMock).toHaveBeenCalledWith(
      expect.objectContaining({ lens: 'neo-spiritual', moodSignal: 'tender-and-open' }),
    )
  })
})
