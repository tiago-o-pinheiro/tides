import { describe, it, expect, vi, beforeEach } from 'vitest'
import { type DailyPromptInput } from '../../../services/ai/build-prompt'
import { type MindsetPromptInput } from '../../../services/ai/build-mindset-prompt'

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

const BARCELONA_WEATHER = {
  temperatureC: 24,
  weatherCode: 3,
  cloudCoverPct: 80,
  precipitationMm: 0,
}

const entryRow = (weatherSnapshot: Record<string, unknown> | null) => ({
  id: 'entry-1',
  intensity: 4,
  moodSlot: 3,
  descriptor: 'inquieto',
  reflection: 'the day would not settle',
  capturedAt: new Date('2026-08-07T19:00:00.000Z'),
  moonPhase: { phase: 'waning-gibbous', illumination: 0.7 },
  astroSnapshot: null,
  weatherSnapshot,
})

const wordlessRow = (weatherSnapshot: Record<string, unknown> | null) => ({
  ...entryRow(weatherSnapshot),
  reflection: '',
})

const dispatch = async (kind: 'reflection' | 'mindset' = 'reflection'): Promise<void> => {
  await new DispatchInsightUseCase().execute({
    moodEntryId: 'entry-1',
    userId: 'user-1',
    kind,
  })
}

const dailyPrompt = (): DailyPromptInput =>
  getInsightWithRetryMock.mock.calls[0]![0].daily as DailyPromptInput

const storedContext = (): DailyPromptInput =>
  insightCreateMock.mock.calls[0]![0].data.contextJson as DailyPromptInput

const mindsetPrompt = (): MindsetPromptInput =>
  getMindsetMock.mock.calls[0]![0] as MindsetPromptInput

beforeEach(() => {
  moodGetUniqueMock.mockReset()
  userGetUniqueMock.mockReset()
  insightCreateMock.mockReset()
  getInsightWithRetryMock.mockReset()
  getMindsetMock.mockReset()

  userGetUniqueMock.mockResolvedValue({ language: 'es' })
  insightCreateMock.mockResolvedValue({ id: 'insight-1' })
  getInsightWithRetryMock.mockResolvedValue({ title: 'ai title', body: 'ai body' })
  getMindsetMock.mockResolvedValue({ title: 'ai mindset', body: 'ai mindset body' })
})

describe('[DispatchInsightUseCase] weather is spoken about wherever it was measured for the user, not only from a live fix', () => {
  it('Given a fresh snapshot fetched for the saved location (no live fix, not replayed), should give the daily composer the weather', async () => {
    moodGetUniqueMock.mockResolvedValue(
      entryRow({ ...BARCELONA_WEATHER, isLiveAnchored: false, isReplayFetched: false }),
    )

    await dispatch()

    expect(dailyPrompt().weather).toEqual(BARCELONA_WEATHER)
  })

  it('Given a fresh snapshot fetched for the saved location, should give the mindset composer the weather too', async () => {
    moodGetUniqueMock.mockResolvedValue(
      wordlessRow({ ...BARCELONA_WEATHER, isLiveAnchored: false, isReplayFetched: false }),
    )

    await dispatch('mindset')

    expect(mindsetPrompt().weather).toBe('24°C, grey and overcast')
  })

  it('Given an entry written before live anchoring was recorded (isLiveAnchored null), should still trust the fresh fetch and give the composer the weather', async () => {
    moodGetUniqueMock.mockResolvedValue(
      entryRow({ ...BARCELONA_WEATHER, isLiveAnchored: null }),
    )

    await dispatch()

    expect(dailyPrompt().weather).toEqual(BARCELONA_WEATHER)
  })

  it('Given the entry is anchored to live coordinates, should give the composer the weather (unchanged)', async () => {
    moodGetUniqueMock.mockResolvedValue(
      entryRow({ ...BARCELONA_WEATHER, isLiveAnchored: true, isReplayFetched: false }),
    )

    await dispatch()

    expect(dailyPrompt().weather).toEqual(BARCELONA_WEATHER)
  })

  it('Given a replayed snapshot, should hand the daily composer no weather at all, live-anchored or not', async () => {
    moodGetUniqueMock.mockResolvedValue(
      entryRow({ ...BARCELONA_WEATHER, isLiveAnchored: false, isReplayFetched: true }),
    )

    await dispatch()

    expect(dailyPrompt().weather).toBeNull()
  })

  it('Given a live-anchored entry replayed hours later, should still hand the daily composer no weather at all', async () => {
    moodGetUniqueMock.mockResolvedValue(
      entryRow({ ...BARCELONA_WEATHER, isLiveAnchored: true, isReplayFetched: true }),
    )

    await dispatch()

    expect(dailyPrompt().weather).toBeNull()
  })

  it('Given a replayed mindset entry, should hand its composer no weather at all', async () => {
    moodGetUniqueMock.mockResolvedValue(
      wordlessRow({ ...BARCELONA_WEATHER, isLiveAnchored: false, isReplayFetched: true }),
    )

    await dispatch('mindset')

    expect(mindsetPrompt().weather).toBeNull()
  })

  it('Given a live-anchored mindset entry replayed hours later, should hand its composer no weather at all', async () => {
    moodGetUniqueMock.mockResolvedValue(
      wordlessRow({ ...BARCELONA_WEATHER, isLiveAnchored: true, isReplayFetched: true }),
    )

    await dispatch('mindset')

    expect(mindsetPrompt().weather).toBeNull()
  })

  it('Given a replayed snapshot, should still carry the mood, the reflection and the sky', async () => {
    moodGetUniqueMock.mockResolvedValue(
      entryRow({ ...BARCELONA_WEATHER, isLiveAnchored: false, isReplayFetched: true }),
    )

    await dispatch()

    expect(dailyPrompt()).toMatchObject({
      intensity: 4,
      descriptor: 'inquieto',
      reflection: 'the day would not settle',
      moonPhase: { phase: 'waning-gibbous', illumination: 0.7 },
    })
  })

  it('Given a replayed snapshot, should keep persisting the weather it was measured with in the stored context', async () => {
    moodGetUniqueMock.mockResolvedValue(
      entryRow({ ...BARCELONA_WEATHER, isLiveAnchored: false, isReplayFetched: true }),
    )

    await dispatch()

    expect(storedContext().weather).toEqual(BARCELONA_WEATHER)
  })

  it('Given the AI declines and the canned reflection is written, should still store the weather it was measured with', async () => {
    moodGetUniqueMock.mockResolvedValue(
      entryRow({ ...BARCELONA_WEATHER, isLiveAnchored: false, isReplayFetched: true }),
    )
    getInsightWithRetryMock.mockResolvedValue(null)

    await dispatch()

    expect(storedContext().weather).toEqual(BARCELONA_WEATHER)
  })

  it('Given a replayed mindset entry, should keep the weather in the stored context', async () => {
    moodGetUniqueMock.mockResolvedValue(
      wordlessRow({ ...BARCELONA_WEATHER, isLiveAnchored: false, isReplayFetched: true }),
    )

    await dispatch('mindset')

    expect(insightCreateMock.mock.calls[0]![0].data.contextJson.weather).toBe(
      '24°C, grey and overcast',
    )
  })

  it('Given an entry with no weather snapshot at all, should compose without one rather than fail', async () => {
    moodGetUniqueMock.mockResolvedValue(entryRow(null))

    await dispatch()

    expect(dailyPrompt().weather).toBeNull()
    expect(insightCreateMock).toHaveBeenCalledTimes(1)
  })

  it('Given a live-anchored entry that was not replayed, should still give the daily composer the weather', async () => {
    moodGetUniqueMock.mockResolvedValue(
      entryRow({ ...BARCELONA_WEATHER, isLiveAnchored: true, isReplayFetched: false }),
    )

    await dispatch()

    expect(dailyPrompt().weather).toEqual(BARCELONA_WEATHER)
  })

  it('Given a live-anchored entry with no replay flag recorded, should still give the daily composer the weather', async () => {
    moodGetUniqueMock.mockResolvedValue(entryRow({ ...BARCELONA_WEATHER, isLiveAnchored: true }))

    await dispatch()

    expect(dailyPrompt().weather).toEqual(BARCELONA_WEATHER)
  })

  it('Given a live-anchored mindset entry that was not replayed, should still give its composer the weather', async () => {
    moodGetUniqueMock.mockResolvedValue(
      wordlessRow({ ...BARCELONA_WEATHER, isLiveAnchored: true, isReplayFetched: false }),
    )

    await dispatch('mindset')

    expect(mindsetPrompt().weather).toBe('24°C, grey and overcast')
  })
})
