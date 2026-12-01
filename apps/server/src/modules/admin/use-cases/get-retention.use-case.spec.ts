import { describe, expect, it, vi } from 'vitest'
import { GetRetentionUseCase } from './get-retention.use-case'
const getRetentionCohorts = vi.hoisted(() => vi.fn())
vi.mock('../repositories/admin-stats.repository', () => ({
  AdminStatsRepository: class {
    getRetentionCohorts = getRetentionCohorts
  },
}))

describe('[GetRetentionUseCase]', () => {
  it('Given a partially mature cohort, should retain exact denominators and weight totals by eligible accounts', async () => {
    getRetentionCohorts.mockResolvedValue([
      {
        cohortWeek: '2026-W37',
        size: 10,
        day2Retained: 3,
        day2Eligible: 5,
        day7Retained: 0,
        day7Eligible: 0,
        day30Retained: 0,
        day30Eligible: 0,
      },
      {
        cohortWeek: '2026-W36',
        size: 2,
        day2Retained: 2,
        day2Eligible: 2,
        day7Retained: 1,
        day7Eligible: 2,
        day30Retained: 0,
        day30Eligible: 0,
      },
    ])
    const result = await new GetRetentionUseCase().execute()
    expect(result.cohorts[0]).toMatchObject({
      size: 10,
      day2Pct: 60,
      day2Retained: 3,
      day2Eligible: 5,
    })
    expect(result.overallDay2Pct).toBe(71.4)
    expect(result.overallDay2Eligible).toBe(7)
    expect(result.overallDay30Eligible).toBe(0)
    expect(result.overallDay30Retained).toBe(0)
  })
  it('Given no accounts, should return zero denominators without NaN', async () => {
    getRetentionCohorts.mockResolvedValue([])
    const result = await new GetRetentionUseCase().execute()
    expect(result.cohorts).toEqual([])
    expect(result.overallDay2Pct).toBe(0)
    expect(result.overallDay2Eligible).toBe(0)
  })
})
