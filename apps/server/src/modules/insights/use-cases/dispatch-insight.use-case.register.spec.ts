import { describe, it, expect, vi, beforeEach } from 'vitest'
import type { FastifyBaseLogger } from 'fastify'

const moodGetUniqueMock = vi.fn()
const userGetUniqueMock = vi.fn()
const insightCreateMock = vi.fn()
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
  },
}))

vi.mock('../repositories/user-memory-fact.repository', () => ({
  UserMemoryFactRepository: class {
    recordWithoutRemovedThemes = vi.fn()
  },
}))

vi.mock('./_ai-retry', () => ({
  getInsightWithRetry: getInsightWithRetryMock,
  getAiResultWithRetry: (_label: string, attemptCall: () => Promise<unknown>) => attemptCall(),
}))

vi.mock('../../../services/ai/get-mindset', () => ({
  getMindset: getMindsetMock,
}))

// Both fallbacks answer with prose that would trip the scanner in this spec's
// locale, so "canned is never scanned" is a discriminating assertion rather
// than one that passes because the fixture happened to be clean.
vi.mock('../../../services/ai/canned-fallback', () => ({
  buildCannedFallback: () => ({
    title: 'uma virada na manhã',
    body: 'A chuva pode ter trazido uma pausa, com outra energia.',
  }),
}))

vi.mock('../../../services/ai/mindset-fallback', () => ({
  buildMindsetFallback: () => ({
    title: 'uma virada na manhã',
    body: 'A chuva pode ter trazido uma pausa, com outra energia.',
  }),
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
  descriptor: 'sereno',
  reflection: 'the day settled early',
  capturedAt: new Date('2026-08-14T19:00:00.000Z'),
  moonPhase: { phase: 'waxing-crescent', illumination: 0.3 },
  astroSnapshot: null,
  weatherSnapshot: null,
}

const VIOLATING_BODY = 'A chuva pode ter trazido uma pausa, com outra energia.'
const CLEAN_BODY = 'Você adiou a ligação de novo, e ela ainda está aí.'

let log: FastifyBaseLogger

const dispatch = async (kind: 'reflection' | 'mindset'): Promise<void> => {
  if (kind === 'mindset') moodGetUniqueMock.mockResolvedValue({ ...ENTRY, reflection: '' })
  await new DispatchInsightUseCase().execute({
    moodEntryId: 'entry-1',
    userId: 'user-1',
    kind,
    log,
  })
}

const registerWarnings = () =>
  (log.warn as unknown as ReturnType<typeof vi.fn>).mock.calls.filter(
    (call) => (call[0] as { event?: string })?.event === 'ai.register.violation',
  )

beforeEach(() => {
  log = { warn: vi.fn(), info: vi.fn(), error: vi.fn() } as unknown as FastifyBaseLogger
  moodGetUniqueMock.mockReset().mockResolvedValue(ENTRY)
  userGetUniqueMock
    .mockReset()
    .mockResolvedValue({ language: 'pt-br', isPremium: false, trialEndsAt: null, reflectionLens: 'gestalt' })
  insightCreateMock.mockReset().mockResolvedValue({ id: 'insight-1' })
  getInsightWithRetryMock
    .mockReset()
    .mockResolvedValue({ title: 'uma virada na manhã', body: VIOLATING_BODY })
  getMindsetMock
    .mockReset()
    .mockResolvedValue({ title: 'uma virada na manhã', body: VIOLATING_BODY })
})

describe('[DispatchInsightUseCase] register telemetry', () => {
  it('Given a violating daily insight, should log the violation and still store the generated body verbatim', async () => {
    await dispatch('reflection')

    expect(registerWarnings()).toHaveLength(2)
    expect(insightCreateMock).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ source: 'ai', body: VIOLATING_BODY }),
      }),
    )
  })

  it('Given a violating daily insight, should name the surface and the locale, never the matched phrase', async () => {
    await dispatch('reflection')

    expect(registerWarnings().map((call) => call[0])).toContainEqual(
      expect.objectContaining({
        event: 'ai.register.violation',
        surface: 'daily',
        locale: 'pt-br',
        moodEntryId: 'entry-1',
        check: 23,
      }),
    )
  })

  it('Given a violating mindset insight, should log with surface: mindset and still store it', async () => {
    await dispatch('mindset')

    expect(registerWarnings().map((call) => call[0])).toContainEqual(
      expect.objectContaining({ surface: 'mindset', check: 24 }),
    )
    expect(insightCreateMock).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ body: VIOLATING_BODY }) }),
    )
  })

  it.each(['reflection', 'mindset'] as const)(
    'Given a clean %s insight, should log nothing',
    async (kind) => {
      getInsightWithRetryMock.mockResolvedValue({ title: 'uma virada', body: CLEAN_BODY })
      getMindsetMock.mockResolvedValue({ title: 'uma virada', body: CLEAN_BODY })

      await dispatch(kind)

      expect(registerWarnings()).toHaveLength(0)
    },
  )

  it.each(['reflection', 'mindset'] as const)(
    'Given a canned %s fallback, should not scan authored prose',
    async (kind) => {
      getInsightWithRetryMock.mockResolvedValue(null)
      getMindsetMock.mockResolvedValue(null)

      await dispatch(kind)

      expect(insightCreateMock).toHaveBeenCalledWith(
        expect.objectContaining({ data: expect.objectContaining({ source: 'canned' }) }),
      )
      expect(registerWarnings()).toHaveLength(0)
    },
  )
})
