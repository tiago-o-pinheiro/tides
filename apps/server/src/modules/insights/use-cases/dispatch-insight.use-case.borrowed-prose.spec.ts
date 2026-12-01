import { describe, it, expect, vi, beforeEach } from 'vitest'
import type { FastifyBaseLogger } from 'fastify'

const moodGetUniqueMock = vi.fn()
const userGetUniqueMock = vi.fn()
const insightCreateMock = vi.fn()
const getInsightWithRetryMock = vi.fn()
const getMindsetMock = vi.fn()
const assembleMemoryContextMock = vi.fn()
const renderedThreadPhrasesMock = vi.fn()
const memoryRecordMock = vi.fn()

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
  assembleMemoryContext: assembleMemoryContextMock,
  renderedThreadPhrases: renderedThreadPhrasesMock,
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
    execute = vi.fn()
  },
}))

vi.mock('./dispatch-weekly-if-due.use-case', () => ({
  DispatchWeeklyIfDueUseCase: class {
    execute = vi.fn()
  },
}))

const { DispatchInsightUseCase } = await import('./dispatch-insight.use-case')

const ENTRY = {
  id: 'entry-1',
  intensity: 3,
  moodSlot: 2,
  descriptor: 'pesado',
  reflection: 'the day carried something I did not name',
  capturedAt: new Date('2026-08-14T19:00:00.000Z'),
  moonPhase: { phase: 'waxing-crescent', illumination: 0.3 },
  astroSnapshot: null,
  weatherSnapshot: null,
}

const PREMIUM_USER = { language: 'en', isPremium: true, trialEndsAt: null, reflectionLens: 'gestalt' }
const FREE_USER = { language: 'en', isPremium: false, trialEndsAt: null, reflectionLens: 'gestalt' }

const JOB_THREAD_PHRASES = ['losing my job', 'flat']

const ECHOING_BODY =
  'Something in the day carried the weight of losing my job, and that stayed with you.'
const CLEAN_BODY = 'The afternoon settled into something quieter than the morning.'

let log: FastifyBaseLogger

const dispatch = async (kind: 'reflection' | 'mindset' = 'reflection'): Promise<void> => {
  await new DispatchInsightUseCase().execute({
    moodEntryId: 'entry-1',
    userId: 'user-1',
    kind,
    log,
  })
}

const borrowedProseWarnings = () =>
  (log.warn as unknown as ReturnType<typeof vi.fn>).mock.calls.filter(
    (call) => (call[0] as { event?: string })?.event === 'ai.memory.borrowed_prose',
  )

beforeEach(() => {
  log = { warn: vi.fn(), info: vi.fn(), error: vi.fn() } as unknown as FastifyBaseLogger
  moodGetUniqueMock.mockReset().mockResolvedValue(ENTRY)
  userGetUniqueMock.mockReset().mockResolvedValue(PREMIUM_USER)
  insightCreateMock.mockReset().mockResolvedValue({ id: 'insight-1' })
  getInsightWithRetryMock
    .mockReset()
    .mockResolvedValue({ title: 'a quiet turn', body: CLEAN_BODY })
  getMindsetMock.mockReset().mockResolvedValue({ title: 'a quiet turn', body: CLEAN_BODY })
  assembleMemoryContextMock
    .mockReset()
    .mockResolvedValue({ openThreads: [] })
  renderedThreadPhrasesMock.mockReset().mockReturnValue(JOB_THREAD_PHRASES)
  memoryRecordMock.mockReset().mockImplementation(async (fact: unknown) => fact)
})

describe('[DispatchInsightUseCase] borrowed-prose telemetry', () => {
  it('Given a daily body echoing the injected thread label verbatim, should log ai.memory.borrowed_prose with a count and no label', async () => {
    getInsightWithRetryMock.mockResolvedValue({ title: '', body: ECHOING_BODY })

    await dispatch('reflection')

    expect(borrowedProseWarnings()).toHaveLength(1)
    expect(borrowedProseWarnings()[0]![0]).toEqual({
      event: 'ai.memory.borrowed_prose',
      surface: 'daily',
      moodEntryId: 'entry-1',
      matchCount: 1,
    })
  })

  it('Given a daily body with no echo, should log nothing', async () => {
    getInsightWithRetryMock.mockResolvedValue({ title: 'a quiet turn', body: CLEAN_BODY })

    await dispatch('reflection')

    expect(borrowedProseWarnings()).toHaveLength(0)
  })

  it('Given a free user (no memory, no thread phrases), should log nothing even on matching prose', async () => {
    userGetUniqueMock.mockResolvedValue(FREE_USER)
    getInsightWithRetryMock.mockResolvedValue({ title: '', body: ECHOING_BODY })

    await dispatch('reflection')

    expect(borrowedProseWarnings()).toHaveLength(0)
  })

  it('Given the echoing body, should still create the insight unchanged', async () => {
    getInsightWithRetryMock.mockResolvedValue({ title: '', body: ECHOING_BODY })

    await dispatch('reflection')

    expect(insightCreateMock).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ source: 'ai', body: ECHOING_BODY }),
      }),
    )
  })

  it('Given a canned daily fallback, should not scan authored prose', async () => {
    getInsightWithRetryMock.mockResolvedValue(null)

    await dispatch('reflection')

    expect(insightCreateMock).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ source: 'canned' }) }),
    )
    expect(borrowedProseWarnings()).toHaveLength(0)
  })
})
