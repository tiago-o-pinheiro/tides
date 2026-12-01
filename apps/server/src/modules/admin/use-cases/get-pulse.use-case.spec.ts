import { describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  getActiveUserCounts: vi.fn(),
  getCheckInActiveCounts: vi.fn(),
  getCheckInStickinessDays: vi.fn(),
  getRollingWeekCounts: vi.fn(),
  getSeries: vi.fn(),
  getFirstDayKey: vi.fn(),
  getLatestBuildUsers: vi.fn(),
  getCallTotals: vi.fn(),
  getFallbackTotals: vi.fn(),
}))
vi.mock('../repositories/admin-stats.repository', () => ({
  AdminStatsRepository: class {
    getActiveUserCounts = mocks.getActiveUserCounts
  },
}))
vi.mock('../repositories/admin-pulse.repository', () => ({
  AdminPulseRepository: class {
    getCheckInActiveCounts = mocks.getCheckInActiveCounts
    getCheckInStickinessDays = mocks.getCheckInStickinessDays
    getRollingWeekCounts = mocks.getRollingWeekCounts
  },
}))
vi.mock('../repositories/metric-day.repository', () => ({
  MetricDayRepository: class {
    getSeries = mocks.getSeries
    getFirstDayKey = mocks.getFirstDayKey
  },
}))
vi.mock('../repositories/admin-clients.repository', () => ({
  AdminClientsRepository: class {
    getLatestBuildUsers = mocks.getLatestBuildUsers
  },
}))
vi.mock('../repositories/admin-ai-usage.repository', () => ({
  AdminAiUsageRepository: class {
    getCallTotals = mocks.getCallTotals
    getFallbackTotals = mocks.getFallbackTotals
  },
}))

const { GetPulseUseCase } = await import('./get-pulse.use-case')

const now = new Date('2026-10-19T16:00:00.000Z')
const hoursBefore = (hours: number) => new Date(now.getTime() - hours * 3_600_000)

const arrange = () => {
  mocks.getActiveUserCounts.mockResolvedValue({ dau: 3, wau: 5, mau: 31 })
  mocks.getCheckInActiveCounts.mockResolvedValue({ dau: 2, wau: 5, mau: 7, monthUserDays: 42 })
  mocks.getCheckInStickinessDays.mockResolvedValue([{ day: '2026-10-18', dau: 1, mau: 4 }])
  mocks.getRollingWeekCounts.mockResolvedValue({
    signupsCurrent: 3,
    signupsPrevious: 2,
    checkInsCurrent: 10,
    checkInsPrevious: 9,
  })
  mocks.getSeries.mockResolvedValue([])
  mocks.getFirstDayKey.mockResolvedValue(null)
  mocks.getLatestBuildUsers.mockResolvedValue([
    { platform: 'ios', appVersion: '1.1.0', users: 2 },
    { platform: 'ios', appVersion: '1.0.4', users: 1 },
  ])
  mocks.getCallTotals.mockResolvedValue({ calls: 12, failures: 2 })
  mocks.getFallbackTotals.mockImplementation(async (_start: Date, end: Date | null) =>
    end === null ? { canned: 1, total: 6 } : { canned: 2, total: 40 },
  )
}

describe('[GetPulseUseCase]', () => {
  it('Given the counts, should report the trigger against server-active MAU and the days left', async () => {
    arrange()

    const result = await new GetPulseUseCase().execute(now)

    expect(result.trigger).toEqual({
      definition: 'server-active-30d',
      monthlyActiveUsers: 31,
      threshold: 500,
      deadline: '2027-03-01',
      daysRemaining: 133,
    })
    expect(result.serverActive.mau).toEqual({ value: 31, smallSample: false })
    expect(result.checkInActive.mau).toEqual({ value: 7, smallSample: true })
  })

  it('Given the windows, should ask for rolling 24h/7d/30d sessions and the seven days before today', async () => {
    arrange()

    await new GetPulseUseCase().execute(now)

    expect(mocks.getActiveUserCounts).toHaveBeenCalledWith(
      hoursBefore(24),
      hoursBefore(24 * 7),
      hoursBefore(24 * 30),
    )
    expect(mocks.getCheckInActiveCounts).toHaveBeenCalledWith('2026-10-19', 30)
    expect(mocks.getCheckInStickinessDays).toHaveBeenCalledWith('2026-10-12', 7)
    expect(mocks.getRollingWeekCounts).toHaveBeenCalledWith(hoursBefore(24 * 7), hoursBefore(24 * 14))
    expect(mocks.getSeries).toHaveBeenCalledWith('2026-07-22')
    expect(mocks.getCallTotals).toHaveBeenCalledWith('2026-10-13')
    expect(mocks.getFallbackTotals).toHaveBeenCalledWith(new Date('2026-10-19T00:00:00.000Z'), null)
    expect(mocks.getFallbackTotals).toHaveBeenCalledWith(
      new Date('2026-10-12T00:00:00.000Z'),
      new Date('2026-10-19T00:00:00.000Z'),
    )
  })

  it('Given the month\'s check-ins, should measure stickiness against the same people the month counts', async () => {
    arrange()

    const result = await new GetPulseUseCase().execute(now)

    expect(result.checkInActive.mau.value).toBe(7)
    expect(result.stickiness.checkInMonth).toEqual({ pct: 20, smallSample: true, averageDau: 1.4 })
  })

  it('Given sightings, should surface the oldest version per platform as attention', async () => {
    arrange()

    const result = await new GetPulseUseCase().execute(now)

    expect(result.attention).toEqual({
      oldestActiveVersions: [
        { platform: 'ios', appVersion: '1.0.4', users: { value: 1, smallSample: true } },
      ],
      aiCallsLast7d: 12,
      aiFailuresLast7d: 2,
      fallbackToday: { canned: 1, total: 6 },
      fallbackPrev7d: { canned: 2, total: 40 },
    })
  })

  it('Given a past deadline, should never report negative days', async () => {
    arrange()

    const result = await new GetPulseUseCase().execute(new Date('2027-04-01T00:00:00.000Z'))

    expect(result.trigger.daysRemaining).toBe(0)
  })
})
