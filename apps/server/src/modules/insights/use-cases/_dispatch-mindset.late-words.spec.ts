import { describe, it, expect, vi, beforeEach } from 'vitest'
import type { MindsetTokens } from '@tides/insights'

type StoredInsight = { id: string }

const spies = vi.hoisted(() => ({
  moodEntryGetUnique: vi.fn(),
  insightCreate: vi.fn(),
  insightDeleteMany: vi.fn(),
}))

vi.mock('../repositories/insight-item.repository', () => ({
  InsightItemRepository: class {
    create = spies.insightCreate
    deleteMany = spies.insightDeleteMany
  },
}))

vi.mock('../../mood-entry/repositories/mood-entry.repository', () => ({
  MoodEntryRepository: class {
    getUnique = spies.moodEntryGetUnique
  },
}))

vi.mock('../../../services/ai/get-mindset', () => ({ getMindset: vi.fn().mockResolvedValue(null) }))
vi.mock('./_ai-retry', () => ({
  getAiResultWithRetry: async (_surface: string, run: () => Promise<unknown>) => run(),
}))
vi.mock('./_memory-fact', () => ({
  extractMemoryFact: vi.fn(),
}))

import { dispatchMindset } from './_dispatch-mindset'

const ENTRY = {
  id: 'entry-1',
  intensity: 2,
  descriptor: 'cansada',
  reflection: '',
  moodSlot: 1,
  capturedAt: new Date('2026-10-26T23:30:00.000Z'),
  localDayKey: '2026-10-26',
  weatherSnapshot: null,
  moonPhase: null,
  astroSnapshot: null,
}

const TOKENS = {
  timeOfDay: 'evening',
  lead: 'a',
  lifeArea: null,
  phaseTone: null,
  weather: null,
  moonTheme: null,
  moonTexture: null,
  tier: 'half',
} as unknown as MindsetTokens

const dispatch = () =>
  dispatchMindset({
    entry: ENTRY as unknown as Parameters<typeof dispatchMindset>[0]['entry'],
    userId: 'user-1',
    locale: 'es',
    tokens: TOKENS,
    premium: false,
    lens: 'none' as unknown as Parameters<typeof dispatchMindset>[0]['lens'],
    writtenIn: null,
  })

describe('[dispatchMindset] words arriving while the wordless reading is being written', () => {
  let storedText: string
  let storedRows: StoredInsight[]

  beforeEach(() => {
    storedText = ''
    storedRows = []
    spies.moodEntryGetUnique.mockReset().mockImplementation(async () => ({ reflection: storedText }))
    spies.insightCreate.mockReset().mockImplementation(async ({ data }: { data: object }) => {
      const row = { id: `row-${storedRows.length + 1}`, ...data }
      storedRows.push(row)
      return row
    })
    spies.insightDeleteMany.mockReset().mockImplementation(async ({ where }: { where: { id: string } }) => {
      storedRows = storedRows.filter((row) => row.id !== where.id)
      return { count: 1 }
    })
  })

  it('Given the entry stays wordless, should store its wordless reading', async () => {
    await dispatch()

    expect(storedRows).toHaveLength(1)
  })

  it('Given the words are saved between the check and the insert, should leave no reading served for the entry', async () => {
    spies.insightCreate.mockImplementationOnce(async ({ data }: { data: object }) => {
      storedText = 'Hoje foi longo.'
      const row = { id: 'row-late', ...data }
      storedRows.push(row)
      return row
    })
    spies.moodEntryGetUnique.mockImplementationOnce(async () => ({ reflection: '' }))

    await dispatch()

    expect(storedRows).toEqual([])
  })
})
