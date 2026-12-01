import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  getUsageDays: vi.fn(),
  getFallbackDays: vi.fn(),
  getFirstDayKey: vi.fn(),
  getCheckInActiveCounts: vi.fn(),
}))
vi.mock('../repositories/admin-ai-usage.repository', () => ({
  AdminAiUsageRepository: class {
    getUsageDays = mocks.getUsageDays
    getFallbackDays = mocks.getFallbackDays
    getFirstDayKey = mocks.getFirstDayKey
  },
}))
vi.mock('../repositories/admin-pulse.repository', () => ({
  AdminPulseRepository: class {
    getCheckInActiveCounts = mocks.getCheckInActiveCounts
  },
}))

const { GetAiUsageUseCase } = await import('./get-ai-usage.use-case')

const now = new Date('2026-10-19T16:00:00.000Z')

const row = (day: string, model: string, promptTokens: number, completionTokens: number, audioSeconds = 0) => ({
  day,
  surface: 'insight-daily',
  provider: 'openai',
  model,
  calls: 2,
  failures: 1,
  promptTokens,
  completionTokens,
  audioSeconds,
})

describe('[GetAiUsageUseCase]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.getFallbackDays.mockResolvedValue([])
    mocks.getFirstDayKey.mockResolvedValue('2026-10-01')
    mocks.getCheckInActiveCounts.mockResolvedValue({ dau: 1, wau: 3, mau: 4 })
  })

  it('Given a range, should read usage for the range and the fixed thirty-day projection window', async () => {
    mocks.getUsageDays.mockResolvedValue([])

    const result = await new GetAiUsageUseCase().execute({ range: 7 }, now)

    expect(mocks.getUsageDays).toHaveBeenNthCalledWith(1, '2026-10-13')
    expect(mocks.getUsageDays).toHaveBeenNthCalledWith(2, '2026-09-20')
    expect(mocks.getFallbackDays).toHaveBeenCalledWith(new Date('2026-10-13T00:00:00.000Z'))
    expect(mocks.getCheckInActiveCounts).toHaveBeenCalledWith('2026-10-19', 30)
    expect(result.pricesAsOf).toBe('2026-10-19')
    expect(result.spendBasis).toBe('list-price-without-cache-discount')
    expect(result.totals).toEqual({
      calls: 0,
      failures: 0,
      promptTokens: 0,
      completionTokens: 0,
      audioSeconds: 0,
      spendUsd: 0,
      unpricedModels: [],
    })
  })

  it('Given only priced models, should price each day and project the per-person spend to a thousand people', async () => {
    const rows = [row('2026-10-18', 'gpt-4.1-mini', 2400, 500), row('2026-10-18', 'gpt-4.1', 3000, 900)]
    mocks.getUsageDays.mockResolvedValue(rows)

    const result = await new GetAiUsageUseCase().execute({}, now)

    expect(result.days.map((day) => day.spendUsd)).toEqual([0.00176, 0.0132])
    expect(result.days.map((day) => day.family)).toEqual(['daily-insight', 'daily-insight'])
    expect(result.totals.spendUsd).toBe(0.01496)
    expect(result.byModel.map((model) => [model.model, model.calls, model.spendUsd])).toEqual([
      ['gpt-4.1-mini', 2, 0.00176],
      ['gpt-4.1', 2, 0.0132],
    ])
    expect(result.projection).toEqual({
      users: 1000,
      windowDays: 30,
      spendUsd: 0.01496,
      checkInMau: 4,
      perUserUsd: 0.00374,
      projectedUsd: 3.74,
      smallSample: true,
      usageHistoryStartsOn: '2026-10-01',
    })
  })

  it('Given an unpriced model, should leave its spend, the total and the projection null and name the model', async () => {
    mocks.getUsageDays.mockResolvedValue([
      row('2026-10-17', 'vendor/unpriced-model', 500, 300),
      row('2026-10-18', 'gpt-4.1-mini', 2400, 500),
    ])

    const result = await new GetAiUsageUseCase().execute({}, now)

    expect(result.days[0]?.spendUsd).toBeNull()
    expect(result.days[1]?.spendUsd).toBe(0.00176)
    expect(result.totals.spendUsd).toBeNull()
    expect(result.totals.unpricedModels).toEqual(['vendor/unpriced-model'])
    expect(result.projection.spendUsd).toBeNull()
    expect(result.projection.perUserUsd).toBeNull()
    expect(result.projection.projectedUsd).toBeNull()
  })

  it('Given stored surfaces, should name the family from the shared map and leave an unknown surface without one', async () => {
    mocks.getUsageDays.mockResolvedValue([
      { ...row('2026-10-18', 'gpt-4.1', 3000, 900), surface: 'horoscope' },
      { ...row('2026-10-18', 'gpt-4.1-mini', 100, 10), surface: 'memory-backfill' },
      { ...row('2026-10-18', 'gpt-4.1-mini', 100, 10), surface: 'retired-surface' },
    ])

    const result = await new GetAiUsageUseCase().execute({}, now)

    expect(result.days.map((day) => [day.surface, day.family])).toEqual([
      ['horoscope', 'weekly-horoscope'],
      ['memory-backfill', 'memory'],
      ['retired-surface', null],
    ])
  })

  it('Given nobody checked in, should not divide the spend by zero', async () => {
    mocks.getUsageDays.mockResolvedValue([row('2026-10-18', 'gpt-4.1-mini', 2400, 500)])
    mocks.getCheckInActiveCounts.mockResolvedValue({ dau: 0, wau: 0, mau: 0 })

    const result = await new GetAiUsageUseCase().execute({}, now)

    expect(result.projection.spendUsd).toBe(0.00176)
    expect(result.projection.perUserUsd).toBeNull()
    expect(result.projection.projectedUsd).toBeNull()
  })

  it('Given spoken entries written out on gpt-transcribe, should price them at 0.0045 dollars a minute', async () => {
    mocks.getUsageDays.mockResolvedValue([row('2026-10-19', 'gpt-transcribe', 0, 0, 600)])

    const result = await new GetAiUsageUseCase().execute({ range: 7 }, now)

    expect(result.totals.spendUsd).toBeCloseTo(0.045, 6)
    expect(result.totals.unpricedModels).toEqual([])
    expect(result.days[0]).toMatchObject({ audioSeconds: 600, spendUsd: 0.045 })
    expect(result.prices.find((price) => price.model === 'gpt-transcribe')).toMatchObject({
      audioPerMinuteUsd: 0.0045,
    })
  })
})
