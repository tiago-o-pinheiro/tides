import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { MindsetTokens } from '@tides/insights'
import { buildDailyPrompt } from '../../../services/ai/build-prompt'
import type { DailyHistoryRow } from './_daily-context'
import type { MoodEntryRow } from './_mindset-prompt'

const getInsightWithRetryMock = vi.hoisted(() => vi.fn())
const insightCreateMock = vi.hoisted(() => vi.fn())
const historyMock = vi.hoisted(() => vi.fn())

vi.mock('../repositories/insight-item.repository', () => ({
  InsightItemRepository: class {
    create = insightCreateMock
  },
}))
vi.mock('./_ai-retry', () => ({ getInsightWithRetry: getInsightWithRetryMock }))
vi.mock('./_daily-history', () => ({ loadDailyHistory: historyMock }))
vi.mock('./_memory-fact', () => ({
  extractMemoryFact: vi.fn(),
  loadPriorThreadPhrases: vi.fn(async () => []),
}))

const { dispatchDaily } = await import('./_dispatch-daily')

const NOW = new Date('2026-10-18T20:00:00.000Z')
const TOKENS = { timeOfDay: 'evening' } as unknown as MindsetTokens

const entry = {
  id: 'entry-now',
  userId: 'user-1',
  intensity: 3,
  descriptor: 'restless',
  moodSlot: 3,
  reflection: 'sleep is thin, work again',
  capturedAt: NOW,
  localDayKey: '2026-10-18',
  moonPhase: { phase: 'waning-gibbous', illumination: 0.7 },
  astroSnapshot: null,
  weatherSnapshot: null,
} as unknown as MoodEntryRow

const historyRow = (daysBefore: number, overrides: Partial<DailyHistoryRow> = {}): DailyHistoryRow => ({
  capturedAt: new Date(NOW.getTime() - daysBefore * 86_400_000),
  localDayKey: '2026-10-17',
  descriptor: 'other',
  moodSlot: null,
  intensity: 3,
  reflection: 'sleep, a quiet one',
  weatherSnapshot: null,
  memoryFact: { keywords: ['sleep'] },
  ...overrides,
})

const run = async () => {
  await dispatchDaily({
    entry,
    userId: 'user-1',
    locale: 'en',
    tokens: TOKENS,
    premium: false,
    lens: 'neutral' as never,
    writtenIn: null,
    astrologyEnabled: false,
  })
  return {
    call: getInsightWithRetryMock.mock.calls[0]![0],
    stored: insightCreateMock.mock.calls[0]![0].data.contextJson,
  }
}

describe('[dispatchDaily] pattern', () => {
  beforeEach(() => {
    getInsightWithRetryMock.mockReset().mockResolvedValue({ title: 't', body: 'b' })
    insightCreateMock.mockReset()
    historyMock.mockReset()
  })

  it('Given a month keyword and a same-word entry, should store the pattern exactly as the prompt received it', async () => {
    historyMock.mockResolvedValue([
      historyRow(1, { descriptor: 'restless' }),
      historyRow(3),
      historyRow(5),
    ])

    const { call, stored } = await run()

    expect(stored.pattern).toEqual(call.daily.pattern)
    expect(stored.pattern.monthKeyword).toEqual({ ordinal: 4, keyword: 'sleep' })
    expect(JSON.stringify(stored)).not.toContain('confirmed')
  })

  it('Given no history, should store a null pattern and render no pattern line', async () => {
    historyMock.mockResolvedValue([])

    const { call, stored } = await run()

    expect(stored.pattern).toBeNull()
    expect(buildDailyPrompt(call.daily)).not.toContain('Their own recent pattern')
  })
})
