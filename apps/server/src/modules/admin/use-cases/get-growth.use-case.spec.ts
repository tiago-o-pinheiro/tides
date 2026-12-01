import { describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  getSignupSeries: vi.fn(),
  getSignupSplits: vi.fn(),
  getActivationBuckets: vi.fn(),
}))
vi.mock('../repositories/admin-stats.repository', () => ({
  AdminStatsRepository: class {
    getSignupSeries = mocks.getSignupSeries
  },
}))
vi.mock('../repositories/admin-growth.repository', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../repositories/admin-growth.repository')>()),
  AdminGrowthRepository: class {
    getSignupSplits = mocks.getSignupSplits
    getActivationBuckets = mocks.getActivationBuckets
  },
}))

const { GetGrowthUseCase } = await import('./get-growth.use-case')

const now = new Date('2026-10-19T16:00:00.000Z')

describe('[GetGrowthUseCase]', () => {
  it('Given no range, should default to thirty days and ask for the signups at least fourteen days old', async () => {
    mocks.getSignupSeries.mockResolvedValue([])
    mocks.getSignupSplits.mockResolvedValue([])
    mocks.getActivationBuckets.mockResolvedValue([])

    const result = await new GetGrowthUseCase().execute({}, now)

    const start = new Date('2026-09-20T00:00:00.000Z')
    expect(result.range).toBe(30)
    expect(result.window).toEqual({ startDay: '2026-09-20', endDay: '2026-10-19' })
    expect(mocks.getSignupSeries).toHaveBeenCalledWith(start)
    expect(mocks.getActivationBuckets).toHaveBeenCalledWith(
      start,
      new Date('2026-10-06T00:00:00.000Z'),
      { entries: 7, days: 2 },
    )
    expect(result.activation).toMatchObject({
      minAgeDays: 14,
      cohortStart: '2026-09-20',
      cohortEnd: '2026-10-05',
    })
  })

  it('Given splits, should list every method in precedence order with zeros, and the languages as found', async () => {
    mocks.getSignupSeries.mockResolvedValue([{ date: '2026-10-19', count: 3 }])
    mocks.getSignupSplits.mockResolvedValue([
      { kind: 'method', key: 'google', count: 2 },
      { kind: 'method', key: 'apple', count: 1 },
      { kind: 'language', key: 'es', count: 2 },
      { kind: 'language', key: 'pt-br', count: 1 },
    ])
    mocks.getActivationBuckets.mockResolvedValue([
      { onboarded: true, entries: 1, days: 1, users: 2 },
      { onboarded: false, entries: 0, days: 0, users: 1 },
    ])

    const result = await new GetGrowthUseCase().execute({ range: 7 }, now)

    expect(result.signInMethods).toEqual({
      precedence: ['apple', 'google', 'email', 'unknown'],
      counts: [
        { method: 'apple', count: 1 },
        { method: 'google', count: 2 },
        { method: 'email', count: 0 },
        { method: 'unknown', count: 0 },
      ],
    })
    expect(result.languages).toEqual([
      { key: 'es', count: 2 },
      { key: 'pt-br', count: 1 },
    ])
    expect(result.signups.total).toEqual({ value: 3, smallSample: true })
    expect(result.activation.steps.map((step) => step.count)).toEqual([3, 2, 2, 0, 0])
    expect(result.activation).toMatchObject({ cohortStart: '2026-10-13', cohortEnd: '2026-10-05' })
  })

  it('Given recent signups the matured cohort leaves out, should count every signup in the range but only the matured ones in activation', async () => {
    mocks.getSignupSeries.mockResolvedValue([])
    mocks.getSignupSplits.mockResolvedValue([
      { kind: 'method', key: 'google', count: 4 },
      { kind: 'method', key: 'apple', count: 1 },
    ])
    mocks.getActivationBuckets.mockResolvedValue([{ onboarded: true, entries: 1, days: 1, users: 2 }])

    const result = await new GetGrowthUseCase().execute({ range: 30 }, now)

    expect(result.signups.total.value).toBe(5)
    expect(result.activation.steps[0]?.count).toBe(2)
  })
})
