import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const moodGetUniqueMock = vi.fn()
const moodGetManyMock = vi.fn()
const userGetUniqueMock = vi.fn()
const insightCreateMock = vi.fn()
const insightGetManyMock = vi.fn()
const getMemoryExtractionMock = vi.fn()
const getInsightWithRetryMock = vi.fn()
const getMindsetMock = vi.fn()
const callAiRawMock = vi.fn()
const threadChoiceGetOneMock = vi.fn()

vi.mock('../../mood-entry/repositories/mood-entry.repository', () => ({
  MoodEntryRepository: class {
    getUnique = moodGetUniqueMock
    getMany = moodGetManyMock
  },
}))

vi.mock('../../day-page/repositories/thread-choice.repository', () => ({
  ThreadChoiceRepository: class {
    getOne = threadChoiceGetOneMock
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
    getMany = insightGetManyMock
  },
}))

vi.mock('../repositories/user-memory-fact.repository', () => ({
  UserMemoryFactRepository: class {
    recordWithoutRemovedThemes = vi.fn(async () => undefined)
  },
}))

vi.mock('../../../services/ai/get-memory-extraction', () => ({
  getMemoryExtraction: getMemoryExtractionMock,
}))

vi.mock('./assemble-memory-context', async () => ({
  ...(await vi.importActual<typeof import('./assemble-memory-context')>('./assemble-memory-context')),
  assembleMemoryContext: vi.fn(async () => ({ openThreads: [] })),
  renderedThreadPhrases: vi.fn(() => []),
}))

vi.mock('../../../services/ai/ai-client', async () => ({
  ...(await vi.importActual<typeof import('../../../services/ai/ai-client')>('../../../services/ai/ai-client')),
  callAiRaw: callAiRawMock,
  isAiConfigured: () => true,
}))

vi.mock('./_ai-retry', () => ({
  getInsightWithRetry: getInsightWithRetryMock,
  getAiResultWithRetry: (_label: string, attemptCall: () => Promise<unknown>) => attemptCall(),
}))

vi.mock('../../../services/ai/get-mindset', () => ({
  getMindset: getMindsetMock,
}))

vi.mock('./dispatch-pattern-if-due.use-case', async () => ({
  ...(await vi.importActual<typeof import('./dispatch-pattern-if-due.use-case')>(
    './dispatch-pattern-if-due.use-case',
  )),
  DispatchPatternIfDueUseCase: class {
    execute = vi.fn(async () => undefined)
  },
}))

vi.mock('./dispatch-weekly-if-due.use-case', () => ({
  DispatchWeeklyIfDueUseCase: class {
    execute = vi.fn(async () => undefined)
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
    execute = vi.fn(async () => undefined)
  },
}))

const { DispatchInsightUseCase } = await import('./dispatch-insight.use-case')
const { buildDailyPrompt } = await import('../../../services/ai/build-prompt')
const { buildMindsetPrompt } = await import('../../../services/ai/build-mindset-prompt')
const { moodLessFallback } = await import('../../../services/ai/mood-less-fallback')

const NOW = new Date('2026-10-20T19:00:00.000Z')
const DAY_MS = 86_400_000
const WORDS = 'Laura me ha llamado. Hemos hablado de todo menos de la comida del domingo.'

const ENTRY_WITH_MOOD = {
  id: 'entry-today',
  userId: 'user-1',
  intensity: 3,
  moodSlot: 2,
  descriptor: 'removida',
  reflection: WORDS,
  capturedAt: NOW,
  localDayKey: '2026-10-20',
  safetyFlag: false,
  moonPhase: { phase: 'waxing-crescent', illumination: 0.3 },
  astroSnapshot: null,
  weatherSnapshot: null,
}

const MOOD_LESS_ENTRY = { ...ENTRY_WITH_MOOD, moodSlot: null, descriptor: '' }

const historyRow = (daysBefore: number) => ({
  id: `entry-${daysBefore}`,
  capturedAt: new Date(NOW.getTime() - daysBefore * DAY_MS),
  localDayKey: new Date(NOW.getTime() - daysBefore * DAY_MS).toISOString().slice(0, 10),
  descriptor: 'triste',
  moodSlot: 4,
  intensity: 5,
  reflection: 'Un día largo.',
  safetyFlag: false,
  weatherSnapshot: null,
  memoryFact: null,
})

const USER = {
  language: 'es',
  isPremium: false,
  trialEndsAt: null,
  foundingMember: true,
  aiReflectionsEnabled: true,
}

const dispatch = (entry: Record<string, unknown>, kind?: 'reflection' | 'mindset') => {
  moodGetUniqueMock.mockResolvedValue(entry)
  return new DispatchInsightUseCase().execute({
    moodEntryId: 'entry-today',
    userId: 'user-1',
    ...(kind ? { kind } : {}),
  })
}

const stored = () => insightCreateMock.mock.calls[0]![0].data as { title: string; body: string; source: string }

const readingUserMessage = () => callAiRawMock.mock.calls[0]![1] as string

const dailyPromptSent = () => {
  const call = getInsightWithRetryMock.mock.calls[0]![0]
  return buildDailyPrompt({ ...call.daily, locale: call.locale })
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(NOW)
  vi.stubEnv('DAILY_READING', 'all')
  threadChoiceGetOneMock.mockReset().mockResolvedValue(null)
  moodGetManyMock.mockReset().mockResolvedValue([historyRow(1), historyRow(2), historyRow(3)])
  userGetUniqueMock.mockReset().mockImplementation(async ({ select }: { select: Record<string, unknown> }) =>
    Object.keys(select).length === 1 && select.email ? { email: 'someone@example.com' } : USER,
  )
  insightCreateMock.mockReset().mockResolvedValue({ id: 'insight-1' })
  insightGetManyMock.mockReset().mockResolvedValue([])
  getMemoryExtractionMock.mockReset().mockResolvedValue(null)
  getInsightWithRetryMock.mockReset().mockResolvedValue(null)
  getMindsetMock.mockReset().mockResolvedValue(null)
  callAiRawMock.mockReset().mockResolvedValue(null)
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllEnvs()
})

describe('[DispatchInsightUseCase] daily reading, an entry kept with no mood', () => {
  it('Given words and no mood, should send the reading no word line and no placeholder degree', async () => {
    await dispatch(MOOD_LESS_ENTRY)

    expect(readingUserMessage()).not.toContain('Word they chose')
    expect(readingUserMessage()).not.toContain('of 5)')
    expect(readingUserMessage()).toContain(WORDS)
  })

  it('Given words, no mood and a provider that fails, should store the canned line that names no feeling', async () => {
    await dispatch(MOOD_LESS_ENTRY)

    expect(stored()).toMatchObject({ source: 'canned', ...moodLessFallback.es })
  })

  it('Given an entry with a mood and a provider that fails, should store the same canned line as before', async () => {
    await dispatch(ENTRY_WITH_MOOD)

    expect(readingUserMessage()).toContain('Word they chose: "removida" — felt somewhat (3 of 5)')
    expect(stored()).toMatchObject({
      source: 'canned',
      title: 'Lo has sentido.',
      body: 'Esta entrada guarda cómo te sentías. Puede quedarse así, sin una historia más grande.',
    })
  })
})

describe('[DispatchInsightUseCase] shipped daily insight, an entry kept with no mood', () => {
  beforeEach(() => {
    vi.stubEnv('DAILY_READING', 'off')
  })

  it('Given words and no mood, should send no word line and no trend drawn from a placeholder degree', async () => {
    await dispatch(MOOD_LESS_ENTRY)

    const prompt = dailyPromptSent()
    expect(prompt).not.toContain('Word they chose')
    expect(prompt).not.toContain('of 5)')
    expect(prompt).not.toContain('Their own recent pattern')
  })

  it('Given words, no mood and a provider that fails, should store the canned line that names no feeling', async () => {
    await dispatch(MOOD_LESS_ENTRY)

    expect(stored()).toMatchObject({ source: 'canned', ...moodLessFallback.es })
  })

  it('Given an entry with a mood and a provider that fails, should store the same canned line as before', async () => {
    await dispatch(ENTRY_WITH_MOOD)

    const prompt = dailyPromptSent()
    expect(prompt).toContain('Word they chose: "removida" — felt somewhat (3 of 5)')
    expect(prompt).toContain('Their own recent pattern: las tres últimas entradas se sintieron con más fuerza que esta')
    expect(stored()).toMatchObject({ source: 'canned', title: 'Lo has sentido.' })
  })
})

describe('[DispatchInsightUseCase] mindset, an entry with neither mood nor words', () => {
  it('Given no mood and no words, should still dispatch the one wordless reading, with no mood lines in it', async () => {
    vi.stubEnv('DAILY_READING', 'off')

    await dispatch({ ...MOOD_LESS_ENTRY, reflection: '' }, 'mindset')

    expect(getMindsetMock).toHaveBeenCalledOnce()
    const prompt = buildMindsetPrompt(getMindsetMock.mock.calls[0]![0])
    expect(prompt).not.toContain('mood_word')
    expect(prompt).not.toContain('mood_intensity')
  })
})
