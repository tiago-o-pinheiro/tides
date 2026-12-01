import { describe, it, expect, vi, beforeEach } from 'vitest'
import { type MindsetPromptInput } from '../../../services/ai/build-mindset-prompt'

const moodGetUniqueMock = vi.fn()
const userGetUniqueMock = vi.fn()
const insightCreateMock = vi.fn()
const getInsightWithRetryMock = vi.fn()
const getMindsetMock = vi.fn()
const dispatchWeeklyExecuteMock = vi.fn()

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
    execute = async () => undefined
  },
}))

vi.mock('./dispatch-weekly-if-due.use-case', () => ({
  DispatchWeeklyIfDueUseCase: class {
    execute = dispatchWeeklyExecuteMock
  },
}))

const { DispatchInsightUseCase } = await import('./dispatch-insight.use-case')

const entryRow = () => ({
  id: 'entry-1',
  intensity: 4,
  moodSlot: 3,
  descriptor: 'inquieto',
  reflection: '',
  capturedAt: new Date('2026-08-07T19:00:00.000Z'),
  moonPhase: { phase: 'waning-gibbous', illumination: 0.7 },
  astroSnapshot: null,
  weatherSnapshot: null,
})

const mindsetPrompt = (): MindsetPromptInput =>
  getMindsetMock.mock.calls[0]![0] as MindsetPromptInput

beforeEach(() => {
  moodGetUniqueMock.mockReset()
  userGetUniqueMock.mockReset()
  insightCreateMock.mockReset()
  getInsightWithRetryMock.mockReset()
  getMindsetMock.mockReset()
  dispatchWeeklyExecuteMock.mockReset().mockResolvedValue(undefined)

  moodGetUniqueMock.mockResolvedValue(entryRow())
  userGetUniqueMock.mockResolvedValue({ language: 'es' })
  insightCreateMock.mockResolvedValue({ id: 'insight-1' })
  getMindsetMock.mockResolvedValue({ title: 'ai mindset', body: 'ai mindset body' })
})

describe('[DispatchInsightUseCase] time-of-day client-zone fallback tier', () => {
  it('Given no explicit timeOfDay and no clientTimeZone (old-client shape), should keep falling back to the server process UTC hours', async () => {
    await new DispatchInsightUseCase().execute({
      moodEntryId: 'entry-1',
      userId: 'user-1',
      kind: 'mindset',
    })

    expect(mindsetPrompt().timeOfDay).toBe('evening')
  })

  it('Given no explicit timeOfDay but a client zone where the same instant reads as local-afternoon, should bucket to afternoon rather than the UTC hour', async () => {
    await new DispatchInsightUseCase().execute({
      moodEntryId: 'entry-1',
      userId: 'user-1',
      kind: 'mindset',
      clientTimeZone: 'America/Sao_Paulo',
    })

    expect(mindsetPrompt().timeOfDay).toBe('afternoon')
  })

  it('Given both an explicit timeOfDay and a clientTimeZone, should prefer the explicit value (the weather-offset tier still wins)', async () => {
    await new DispatchInsightUseCase().execute({
      moodEntryId: 'entry-1',
      userId: 'user-1',
      kind: 'mindset',
      timeOfDay: 'morning',
      clientTimeZone: 'America/Sao_Paulo',
    })

    expect(mindsetPrompt().timeOfDay).toBe('morning')
  })

  it('Given a clientTimeZone that is not a valid IANA zone, should fall back to the server process UTC hours rather than throw', async () => {
    await expect(
      new DispatchInsightUseCase().execute({
        moodEntryId: 'entry-1',
        userId: 'user-1',
        kind: 'mindset',
        clientTimeZone: 'not/a-real-zone',
      }),
    ).resolves.not.toThrow()

    expect(mindsetPrompt().timeOfDay).toBe('evening')
  })

  it('Given a clientTimeZone, should forward it to the weekly dispatcher so the weekly window agrees with the client', async () => {
    await new DispatchInsightUseCase().execute({
      moodEntryId: 'entry-1',
      userId: 'user-1',
      kind: 'mindset',
      clientTimeZone: 'America/Sao_Paulo',
    })

    expect(dispatchWeeklyExecuteMock).toHaveBeenCalledWith(
      expect.objectContaining({ clientTimeZone: 'America/Sao_Paulo' }),
    )
  })
})
