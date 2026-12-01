import { describe, expect, it, vi, beforeEach } from 'vitest'

const mocks = vi.hoisted(() => ({
  getWeeklyCheckIns: vi.fn(),
  getReflectionCounts: vi.fn(),
  getCheckInGaps: vi.fn(),
  getEssayCounts: vi.fn(),
  getSensitiveCounts: vi.fn(),
}))
vi.mock('../repositories/admin-engagement.repository', () => ({
  AdminEngagementRepository: class {
    getWeeklyCheckIns = mocks.getWeeklyCheckIns
    getReflectionCounts = mocks.getReflectionCounts
    getCheckInGaps = mocks.getCheckInGaps
    getEssayCounts = mocks.getEssayCounts
    getSensitiveCounts = mocks.getSensitiveCounts
  },
}))

const { GetEngagementUseCase } = await import('./get-engagement.use-case')

const now = new Date('2026-10-19T16:00:00.000Z')

const givenNothing = () => {
  mocks.getWeeklyCheckIns.mockResolvedValue([])
  mocks.getReflectionCounts.mockResolvedValue({ written: 0, total: 0 })
  mocks.getCheckInGaps.mockResolvedValue([])
  mocks.getEssayCounts.mockResolvedValue({ pinned: 0, dismissed: 0, released: 0 })
  mocks.getSensitiveCounts.mockResolvedValue([])
}

describe('[GetEngagementUseCase]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    givenNothing()
  })

  it('Given no range, should cover the ISO weeks overlapping the thirty local days and mark the edge weeks partial', async () => {
    const result = await new GetEngagementUseCase().execute({}, now)

    const start = new Date('2026-09-20T00:00:00.000Z')
    expect(mocks.getWeeklyCheckIns).toHaveBeenCalledWith('2026-09-20')
    expect(mocks.getCheckInGaps).toHaveBeenCalledWith('2026-09-20')
    expect(mocks.getSensitiveCounts).toHaveBeenCalledWith(start)
    expect(result.window).toEqual({ startDay: '2026-09-20', endDay: '2026-10-19' })
    expect(result.checkInsPerWeek.map((week) => [week.weekStart, week.isoWeek, week.partial])).toEqual([
      ['2026-09-14', '2026-W38', true],
      ['2026-09-21', '2026-W39', false],
      ['2026-09-28', '2026-W40', false],
      ['2026-10-05', '2026-W41', false],
      ['2026-10-12', '2026-W42', false],
      ['2026-10-19', '2026-W43', true],
    ])
  })

  it('Given check-ins per week, should divide by the people active that week, carry the written share and the days-per-person buckets, and leave empty weeks at zero', async () => {
    mocks.getWeeklyCheckIns.mockResolvedValue([
      {
        weekStart: '2026-10-12',
        checkIns: 7,
        written: 4,
        people: 3,
        oneDay: 1,
        twoToThreeDays: 1,
        fourToFiveDays: 0,
        sixToSevenDays: 1,
      },
    ])

    const result = await new GetEngagementUseCase().execute({ range: 7 }, now)

    expect(result.checkInsPerWeek).toEqual([
      {
        weekStart: '2026-10-12',
        isoWeek: '2026-W42',
        partial: true,
        checkIns: 7,
        people: 3,
        perPerson: 2.3,
        written: 4,
        total: 7,
        daysBuckets: { '1': 1, '2-3': 1, '4-5': 0, '6-7': 1 },
      },
      {
        weekStart: '2026-10-19',
        isoWeek: '2026-W43',
        partial: true,
        checkIns: 0,
        people: 0,
        perPerson: null,
        written: 0,
        total: 0,
        daysBuckets: { '1': 0, '2-3': 0, '4-5': 0, '6-7': 0 },
      },
    ])
  })

  it('Given reflections, should report written, empty and the share, and no share when there are no entries', async () => {
    mocks.getReflectionCounts.mockResolvedValueOnce({ written: 3, total: 8 })

    const withEntries = await new GetEngagementUseCase().execute({}, now)
    const withoutEntries = await new GetEngagementUseCase().execute({}, now)

    expect(withEntries.reflections).toEqual({ written: 3, empty: 5, total: 8, writtenPct: 37.5 })
    expect(withoutEntries.reflections).toEqual({ written: 0, empty: 0, total: 0, writtenPct: null })
  })

  it('Given gap rows, should return every bucket in order with zeros for the missing ones', async () => {
    mocks.getCheckInGaps.mockResolvedValue([
      { bucket: '30+', count: 1 },
      { bucket: '1', count: 6 },
    ])

    const result = await new GetEngagementUseCase().execute({}, now)

    expect(result.gaps).toEqual([
      { bucket: '1', count: 6 },
      { bucket: '2', count: 0 },
      { bucket: '3-6', count: 0 },
      { bucket: '7-13', count: 0 },
      { bucket: '14-29', count: 0 },
      { bucket: '30+', count: 1 },
    ])
  })

  it('Given a dream week behind four people, one behind five and one with none, should suppress only the first', async () => {
    mocks.getSensitiveCounts.mockResolvedValue([
      { series: 'dreams', key: '2026-10-05', count: 11, people: 4 },
      { series: 'dreams', key: '2026-10-12', count: 9, people: 5 },
    ])

    const result = await new GetEngagementUseCase().execute({}, now)

    const byWeek = Object.fromEntries(result.dreamsPerWeek.map((week) => [week.weekStart, week.value]))
    expect(byWeek['2026-10-05']).toEqual({ suppressed: true })
    expect(byWeek['2026-10-12']).toEqual({ suppressed: false, count: 9 })
    expect(byWeek['2026-09-28']).toEqual({ suppressed: false, count: 0 })
  })

  it('Given claim verdicts, should suppress per verdict, keep the known order and append unknown verdicts after it', async () => {
    mocks.getSensitiveCounts.mockResolvedValue([
      { series: 'claims', key: 'reject', count: 6, people: 6 },
      { series: 'claims', key: 'confirm', count: 20, people: 4 },
      { series: 'claims', key: 'legacy', count: 5, people: 5 },
      { series: 'hypotheses', key: 'offered', count: 40, people: 5 },
      { series: 'opportunities', key: 'acted', count: 3, people: 3 },
      { series: 'questions', key: 'kept', count: 12, people: 7 },
    ])

    const result = await new GetEngagementUseCase().execute({}, now)

    expect(result.awareness.claims).toEqual([
      { key: 'confirm', value: { suppressed: true } },
      { key: 'reject', value: { suppressed: false, count: 6 } },
      { key: 'undo', value: { suppressed: false, count: 0 } },
      { key: 'legacy', value: { suppressed: false, count: 5 } },
    ])
    expect(result.awareness.hypothesesOffered).toEqual({ suppressed: false, count: 40 })
    expect(result.awareness.opportunities).toEqual([
      { key: 'shown', value: { suppressed: false, count: 0 } },
      { key: 'acted', value: { suppressed: true } },
    ])
    expect(result.questionSets).toEqual([{ key: 'kept', value: { suppressed: false, count: 12 } }])
  })

  it('Given a week behind two people, should send no count for it while the empty weeks show zero', async () => {
    mocks.getSensitiveCounts.mockResolvedValue([
      { series: 'memory', key: '2026-10-12', count: 31, people: 2 },
    ])

    const result = await new GetEngagementUseCase().execute({}, now)

    expect(JSON.stringify(result.memoryRecordsPerWeek)).not.toContain('31')
    const byWeek = Object.fromEntries(result.memoryRecordsPerWeek.map((week) => [week.weekStart, week.value]))
    expect(byWeek['2026-10-12']).toEqual({ suppressed: true })
    expect(byWeek['2026-10-05']).toEqual({ suppressed: false, count: 0 })
  })
})
