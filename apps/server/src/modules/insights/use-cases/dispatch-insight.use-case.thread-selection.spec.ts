import { describe, it, expect, vi, beforeEach } from 'vitest'
import type { MindsetTokens } from '@tides/insights'
import { buildDailyPrompt, type DailyPromptInput } from '../../../services/ai/build-prompt'
import { type MindsetPromptInput } from '../../../services/ai/build-mindset-prompt'

const moodGetUniqueMock = vi.fn()
const userGetUniqueMock = vi.fn()
const insightCreateMock = vi.fn()
const getInsightWithRetryMock = vi.fn()
const getMindsetMock = vi.fn()
const assembleMindsetTokensMock = vi.fn()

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

vi.mock('./assemble-mindset-tokens', () => ({
  assembleMindsetTokens: (...args: unknown[]) => assembleMindsetTokensMock(...args),
  toMindsetUserContext: () => ({
    natalChart: null,
    birthDate: null,
    birthTime: null,
    birthPlaceLat: null,
    birthPlaceLng: null,
  }),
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

const BARCELONA_WEATHER = {
  temperatureC: 24,
  weatherCode: 3,
  cloudCoverPct: 80,
  precipitationMm: 0,
}

const tokens = (overrides: Partial<MindsetTokens>): MindsetTokens => ({
  locale: 'es',
  timeOfDay: 'evening',
  moodWord: 'inquieto',
  moodIntensity: 4,
  lifeArea: null,
  phaseTone: 'una liberación lenta',
  phaseMotion: null,
  moonTheme: 'lo que no se dice',
  moonTexture: 'algo antiguo subiendo',
  weather: '24°C, grey and overcast',
  lead: 'moonSign',
  cuspUncertain: false,
  ...overrides,
})

const entryRow = (
  isLiveAnchored: boolean | null,
  isReplayFetched: boolean | null = false,
) => ({
  id: 'entry-1',
  intensity: 4,
  moodSlot: 3,
  descriptor: 'inquieto',
  reflection: 'the day would not settle',
  capturedAt: new Date('2026-08-07T19:00:00.000Z'),
  moonPhase: { phase: 'waningGibbous', illumination: 0.7 },
  astroSnapshot: null,
  weatherSnapshot: { ...BARCELONA_WEATHER, isLiveAnchored, isReplayFetched },
})

const dispatch = async (kind: 'reflection' | 'mindset' = 'reflection'): Promise<void> => {
  await new DispatchInsightUseCase().execute({
    moodEntryId: 'entry-1',
    userId: 'user-1',
    kind,
  })
}

const dailyPromptText = (): string => {
  const call = getInsightWithRetryMock.mock.calls[0]![0] as { daily: DailyPromptInput; locale: 'es' }
  return buildDailyPrompt({ ...call.daily, locale: call.locale })
}

const mindsetPrompt = (): MindsetPromptInput =>
  getMindsetMock.mock.calls[0]![0] as MindsetPromptInput

beforeEach(() => {
  moodGetUniqueMock.mockReset()
  userGetUniqueMock.mockReset()
  insightCreateMock.mockReset()
  getInsightWithRetryMock.mockReset()
  getMindsetMock.mockReset()
  assembleMindsetTokensMock.mockReset()

  userGetUniqueMock.mockResolvedValue({ language: 'es' })
  insightCreateMock.mockResolvedValue({ id: 'insight-1' })
  getInsightWithRetryMock.mockResolvedValue({ title: 'ai title', body: 'ai body' })
  getMindsetMock.mockResolvedValue({ title: 'ai mindset', body: 'ai mindset body' })
  moodGetUniqueMock.mockResolvedValue(entryRow(true))
  assembleMindsetTokensMock.mockReturnValue(tokens({}))
})

describe('[DispatchInsightUseCase] the composer always receives trusted weather; the undercurrent rides beside it', () => {
  it('Given a house lead and live-anchored weather, should carry the Sky line in the user\'s locale and no air line while it is gated off', async () => {
    assembleMindsetTokensMock.mockReturnValue(
      tokens({ lead: 'house', lifeArea: 'la casa y el suelo bajo las cosas' }),
    )
    userGetUniqueMock.mockResolvedValue({ language: 'es', astrologyEnabled: true, birthDate: new Date('1990-01-01'), birthTime: '10:00', birthPlace: 'Barcelona', birthPlaceLat: 41.4, birthPlaceLng: 2.2 })

    await dispatch()

    expect(dailyPromptText()).toContain('Sky: nublado, 24°C, luna gibosa menguante')
    expect(dailyPromptText()).not.toContain('Also in the air today:')
    expect(insightCreateMock.mock.calls[0]![0].data.contextJson.themeTokens.lifeArea).toBe('la casa y el suelo bajo las cosas')
  })

  it('Given a moon-sign lead and live-anchored weather, should carry the Sky line', async () => {
    await dispatch()

    expect(dailyPromptText()).toContain('Sky: nublado, 24°C, luna gibosa menguante')
  })

  it('Given weather that was not live-anchored but was freshly fetched, should still carry the Sky weather', async () => {
    moodGetUniqueMock.mockResolvedValue(entryRow(false))

    await dispatch()

    expect(dailyPromptText()).toContain('Sky: nublado, 24°C')
  })

  it('Given a replayed weather snapshot, should carry only the moon on the Sky line', async () => {
    moodGetUniqueMock.mockResolvedValue(entryRow(false, true))

    await dispatch()

    expect(dailyPromptText()).toContain('Sky: luna gibosa menguante')
    expect(dailyPromptText()).not.toContain('24°C')
  })

  it('Given the astrology layer off, should never carry the air line even when tokens hold a phase tone', async () => {
    userGetUniqueMock.mockResolvedValue({ language: 'es', astrologyEnabled: false })

    await dispatch()

    expect(dailyPromptText()).toContain('Sky: nublado, 24°C, luna gibosa menguante')
    expect(dailyPromptText()).not.toContain('Also in the air today:')
    expect(dailyPromptText()).not.toContain('A quiet undercurrent today')
  })

  it('Given no sky lens at all and live-anchored weather, should carry the Sky line and no air line', async () => {
    assembleMindsetTokensMock.mockReturnValue(
      tokens({ lead: null, lifeArea: null, moonTheme: null, phaseTone: null }),
    )

    await dispatch()

    expect(dailyPromptText()).toContain('Sky: nublado, 24°C')
    expect(dailyPromptText()).not.toContain('Also in the air today:')
  })

  it('Given a house lead and live-anchored, non-replayed weather on the mindset path, should carry both threads — mindset thread choice is prose-governed, not code-selected', async () => {
    assembleMindsetTokensMock.mockReturnValue(
      tokens({ lead: 'house', lifeArea: 'la casa y el suelo bajo las cosas' }),
    )
    moodGetUniqueMock.mockResolvedValue({ ...entryRow(true), reflection: '' })

    await dispatch('mindset')

    expect(mindsetPrompt().phaseTone).toBe('una liberación lenta')
    expect(mindsetPrompt().weather).toBe('24°C, grey and overcast')
    expect(mindsetPrompt().sky).toBe('nublado, 24°C, luna gibosa menguante')
  })

  it('Given a replayed snapshot, should still store what was measured', async () => {
    moodGetUniqueMock.mockResolvedValue(entryRow(false, true))

    await dispatch()

    expect(insightCreateMock.mock.calls[0]![0].data.contextJson.weather).toEqual(
      BARCELONA_WEATHER,
    )
  })

  it('Given a mocked repository without a history read, should still compose and store the insight', async () => {
    await dispatch()

    expect(insightCreateMock).toHaveBeenCalledTimes(1)
    expect(insightCreateMock.mock.calls[0]![0].data.contextJson.sinceLast).toBeNull()
    expect(insightCreateMock.mock.calls[0]![0].data.contextJson.pattern).toBeNull()
  })
})
