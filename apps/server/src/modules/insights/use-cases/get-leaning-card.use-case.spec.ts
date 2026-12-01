import { describe, it, expect, vi, beforeEach } from 'vitest'
import { FormatRegistry } from '@sinclair/typebox'

FormatRegistry.Set('date-time', (value) => !Number.isNaN(Date.parse(value)))

const getOneMock = vi.fn()

vi.mock('../repositories/insight-item.repository', () => ({
  InsightItemRepository: class {
    getOne = getOneMock
  },
}))

const { GetLeaningCardUseCase } = await import('./get-leaning-card.use-case')
const { leaningCycleKey } = await import('./dispatch-leaning-if-due.use-case')

const leaningRow = (overrides: Record<string, unknown> = {}) => ({
  id: 'leaning-1',
  userId: 'user-1',
  moodEntryId: null,
  cadence: 'leaning',
  source: 'canned',
  locale: 'en',
  title: '',
  body: 'So far, something in you has stirred more on the warmer days. It may not hold.',
  weeklyWindowKey: leaningCycleKey(),
  civilDayKey: null,
  templateId: null,
  contextJson: { templateId: 'leaning-warmth', direction: 'higher', requiredTier: 'core' },
  createdAt: new Date(),
  ...overrides,
})

describe('[GetLeaningCardUseCase]', () => {
  beforeEach(() => {
    getOneMock.mockReset().mockResolvedValue(null)
  })

  it('Given no row for this cycle, should serve nothing', async () => {
    expect(await new GetLeaningCardUseCase().execute('user-1', 'en')).toBeNull()
  })

  it('Given this cycle row, should read it by the current cycle key so a suppressed week cannot be filled by a stale one', async () => {
    getOneMock.mockResolvedValue(leaningRow())

    await new GetLeaningCardUseCase().execute('user-1', 'en')

    expect(getOneMock).toHaveBeenCalledWith({
      where: { userId: 'user-1', cadence: 'leaning', weeklyWindowKey: leaningCycleKey() },
    })
  })

  it('Given a legacy Catalan request, should re-resolve Spanish copy from the catalog', async () => {
    getOneMock.mockResolvedValue(leaningRow())

    const card = await new GetLeaningCardUseCase().execute('user-1', 'ca')

    expect(card).toMatchObject({
      locale: 'es',
      body: 'Hasta ahora, tus emociones han sido más intensas en los días más cálidos. Puede que esto cambie.',
    })
  })

  it('Given the card, should carry its templateId so the client can match it by prefix', async () => {
    getOneMock.mockResolvedValue(leaningRow())

    const card = await new GetLeaningCardUseCase().execute('user-1', 'en')

    expect(card?.contextJson?.templateId).toBe('leaning-warmth')
    expect(card?.cadence).toBe('leaning')
  })

  it('Given a row whose context lost its direction, should serve the stored prose rather than nothing when the locale matches', async () => {
    getOneMock.mockResolvedValue(leaningRow({ contextJson: { templateId: 'leaning-warmth' } }))

    const card = await new GetLeaningCardUseCase().execute('user-1', 'en')

    expect(card?.body).toBe(
      'So far, something in you has stirred more on the warmer days. It may not hold.',
    )
  })
})
