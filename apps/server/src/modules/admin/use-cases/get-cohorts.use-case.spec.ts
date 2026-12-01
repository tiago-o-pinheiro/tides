import { describe, expect, it, vi } from 'vitest'

const getCohortRows = vi.hoisted(() => vi.fn())
vi.mock('../repositories/admin-cohorts.repository', () => ({
  AdminCohortsRepository: class {
    getCohortRows = getCohortRows
  },
}))

const { GetCohortsUseCase } = await import('./get-cohorts.use-case')

const monday = new Date('2026-10-19T16:00:00.000Z')

describe('[GetCohortsUseCase]', () => {
  it('Given no weeks param, should build twelve cohorts ending the week before the current one', async () => {
    getCohortRows.mockResolvedValue([])

    const result = await new GetCohortsUseCase().execute({}, monday)

    expect(getCohortRows).toHaveBeenCalledWith('2026-07-27', '2026-10-19')
    expect(result.weeks).toBe(12)
    expect(result.currentWeekStart).toBe('2026-10-19')
    expect(result.cohorts.map((cohort) => cohort.weekStart).at(-1)).toBe('2026-10-12')
  })

  it('Given rows, should give each cohort one cell per fully elapsed week and drop the current week', async () => {
    getCohortRows.mockResolvedValue([
      { kind: 'size', weekStart: '2026-10-05', week: null, people: 3 },
      { kind: 'cell', weekStart: '2026-10-05', week: 0, people: 3 },
      { kind: 'cell', weekStart: '2026-10-05', week: 1, people: 1 },
      { kind: 'cell', weekStart: '2026-10-05', week: 2, people: 1 },
      { kind: 'size', weekStart: '2026-10-12', week: null, people: 2 },
      { kind: 'cell', weekStart: '2026-10-12', week: 1, people: 2 },
    ])

    const result = await new GetCohortsUseCase().execute({ weeks: 2 }, monday)

    expect(result.cohorts).toEqual([
      {
        isoWeek: '2026-W41',
        weekStart: '2026-10-05',
        n: 3,
        smallSample: true,
        cells: [
          { week: 0, retained: 3 },
          { week: 1, retained: 1 },
        ],
      },
      {
        isoWeek: '2026-W42',
        weekStart: '2026-10-12',
        n: 2,
        smallSample: true,
        cells: [{ week: 0, retained: 0 }],
      },
    ])
  })
})
