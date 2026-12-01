import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Value } from '@sinclair/typebox/value'
import { Models } from '@tides/models'
import '../../../core/typebox/register-formats'
import { GetExplorationUseCase } from './get-exploration.use-case'
const mocks = vi.hoisted(() => ({ signs: vi.fn(), aggregates: vi.fn(), product: vi.fn() }))
vi.mock('../repositories/admin-exploration.repository', () => ({
  AdminExplorationRepository: class {
    getEligibleSigns = mocks.signs
    getAggregates = mocks.aggregates
    getProductAggregates = mocks.product
  },
}))

describe('[GetExplorationUseCase]', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-09-20T13:45:00Z'))
    mocks.signs.mockReset().mockResolvedValue([])
    mocks.aggregates.mockReset().mockResolvedValue([])
    mocks.product.mockReset().mockResolvedValue([])
  })
  afterEach(() => vi.useRealTimers())

  it('Given a 7-day window, should exclude today and use a non-overlapping equal previous window', async () => {
    const result = await new GetExplorationUseCase().execute({
      days: 7,
      language: 'es',
      basis: 'checkins',
    })
    expect(result.window).toEqual({
      start: '2026-09-13T00:00:00.000Z',
      end: '2026-09-20T00:00:00.000Z',
      previousStart: '2026-09-06T00:00:00.000Z',
    })
    expect(mocks.signs).toHaveBeenCalledWith('es', new Date('2026-09-20T13:45:00Z'))
    expect(mocks.aggregates).toHaveBeenCalledWith(
      expect.objectContaining({
        language: 'es',
        basis: 'checkins',
        start: new Date(result.window.start),
        end: new Date(result.window.end),
      }),
      [],
    )
    expect(result.trend).toHaveLength(7)
    expect(Value.Check(Models.AdminExploration, result)).toBe(true)
  })

  it('Given omitted controls, should default to people across 30 completed days and all languages', async () => {
    const result = await new GetExplorationUseCase().execute({})
    expect(result).toMatchObject({
      days: 30,
      language: 'all',
      basis: 'people',
      minimumSegmentUsers: 10,
    })
    expect(result.window.start).toBe('2026-08-21T00:00:00.000Z')
  })
})
