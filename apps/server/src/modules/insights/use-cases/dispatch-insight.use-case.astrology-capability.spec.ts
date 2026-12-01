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
  moonPhase: { phase: 'waxingCrescent', illumination: 0.3 },
  astroSnapshot: {
    positions: { moon: { sign: 'Cancer', degree: 12 }, sun: { sign: 'Leo', degree: 3 } },
  },
  weatherSnapshot: null,
}

const WORDLESS_ENTRY = { ...ENTRY, reflection: '' }

const ASTROLOGY_USER = {
  language: 'en',
  isPremium: false,
  trialEndsAt: null,
  reflectionLens: 'gestalt',
  astrologyEnabled: true,
  birthDate: new Date('1990-01-01T00:00:00.000Z'),
  birthTime: '12:00',
  birthPlace: 'Barcelona, Spain',
  birthPlaceLat: 41.38,
  birthPlaceLng: 2.17,
}

const dispatch = async (
  kind: 'reflection' | 'mindset',
  astrologyCapable?: boolean,
): Promise<void> => {
  if (kind === 'mindset') moodGetUniqueMock.mockResolvedValue(WORDLESS_ENTRY)
  await new DispatchInsightUseCase().execute({
    moodEntryId: 'entry-1',
    userId: 'user-1',
    kind,
    ...(astrologyCapable === undefined ? {} : { astrologyCapable }),
  })
}

const SIGN_NAMES = /aries|taurus|gemini|cancer|leo|virgo|libra|scorpio|sagittarius|capricorn|aquarius|pisces/i

beforeEach(() => {
  moodGetUniqueMock.mockReset().mockResolvedValue(ENTRY)
  userGetUniqueMock.mockReset().mockResolvedValue(ASTROLOGY_USER)
  insightCreateMock.mockReset().mockResolvedValue({ id: 'insight-1' })
  getInsightWithRetryMock.mockReset().mockResolvedValue({ title: 'ai title', body: 'ai body' })
  getMindsetMock.mockReset().mockResolvedValue({ title: 'ai mindset', body: 'ai mindset body' })
  assembleMemoryContextMock.mockReset().mockResolvedValue({ openThreads: [] })
  getMemoryExtractionMock.mockReset().mockResolvedValue({
    keywords: [],
    moodSignal: null,
    themes: [],
    openThread: null,
  })
  memoryRecordMock.mockReset().mockImplementation(async (fact: unknown) => fact)
  dispatchWeeklyExecuteMock.mockReset().mockResolvedValue(undefined)
  dispatchPatternExecuteMock.mockReset().mockResolvedValue(undefined)
})

describe('[DispatchInsightUseCase] astrology capability', () => {
  it('Given a client that does not declare astrology, should hand the daily composer no theme tokens', async () => {
    await dispatch('reflection', false)

    const { daily } = getInsightWithRetryMock.mock.calls[0]![0] as {
      daily: { themeTokens: unknown }
    }
    expect(daily.themeTokens).toBeNull()
  })

  it('Given a client that does not declare astrology, should hand the mindset composer no sign theme or texture', async () => {
    await dispatch('mindset', false)

    const promptInput = getMindsetMock.mock.calls[0]![0] as Record<string, unknown>
    expect(promptInput['signTheme']).toBeNull()
    expect(promptInput['signTexture']).toBeNull()
    expect(JSON.stringify(promptInput)).not.toMatch(SIGN_NAMES)
  })

  it('Given a client that does not declare astrology, should persist a mindset row with no sign theme', async () => {
    await dispatch('mindset', false)

    const stored = insightCreateMock.mock.calls[0]![0] as {
      data: { contextJson: { signTheme: unknown; signTexture: unknown } }
    }
    expect(stored.data.contextJson.signTheme).toBeNull()
    expect(stored.data.contextJson.signTexture).toBeNull()
  })

  it('Given a client that does not declare astrology and a stored layer that is on, should give the weekly dispatch the stored state so the week reads the same on every device', async () => {
    await dispatch('reflection', false)

    expect(dispatchWeeklyExecuteMock.mock.calls[0]![0]).toMatchObject({ astrologyEnabled: true })
  })

  it('Given a client that does not declare astrology and a stored layer that is off, should tell the weekly dispatch the layer is off', async () => {
    userGetUniqueMock.mockResolvedValue({ ...ASTROLOGY_USER, astrologyEnabled: false })

    await dispatch('reflection', false)

    expect(dispatchWeeklyExecuteMock.mock.calls[0]![0]).toMatchObject({ astrologyEnabled: false })
  })

  it('Given a client with no header, should compose with the sign theme exactly as before the gate', async () => {
    await dispatch('mindset')

    const promptInput = getMindsetMock.mock.calls[0]![0] as Record<string, unknown>
    expect(promptInput['signTheme']).toBe('feelings and the need for care')
    expect(dispatchWeeklyExecuteMock.mock.calls[0]![0]).toMatchObject({ astrologyEnabled: true })
  })

  it('Given a declaring client, should compose identically to a client with no header', async () => {
    await dispatch('mindset')
    const noHeader = getMindsetMock.mock.calls[0]![0]
    getMindsetMock.mockClear()

    await dispatch('mindset', true)

    expect(getMindsetMock.mock.calls[0]![0]).toEqual(noHeader)
  })

  it('Given a client with no header, should hand the daily composer the same theme tokens as a declaring client', async () => {
    await dispatch('reflection')
    const noHeader = (getInsightWithRetryMock.mock.calls[0]![0] as { daily: unknown }).daily
    getInsightWithRetryMock.mockClear()

    await dispatch('reflection', true)

    expect((getInsightWithRetryMock.mock.calls[0]![0] as { daily: unknown }).daily).toEqual(noHeader)
    expect((noHeader as { themeTokens: unknown }).themeTokens).not.toBeNull()
  })
})
