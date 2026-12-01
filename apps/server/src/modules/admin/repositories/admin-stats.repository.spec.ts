import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { Prisma } from '@prisma/client'
import { AdminStatsRepository } from './admin-stats.repository'
import { entryHoldsAMood } from './admin-sql'

const mocks = vi.hoisted(() => ({
  userCount: vi.fn(),
  userGroupBy: vi.fn(),
  moodEntryCount: vi.fn(),
  moodEntryGroupBy: vi.fn(),
  moodEntryAggregate: vi.fn(),
  queryRaw: vi.fn(),
}))

vi.mock('../../../services/db/prisma', () => ({
  prisma: {
    user: { count: mocks.userCount, groupBy: mocks.userGroupBy },
    moodEntry: {
      count: mocks.moodEntryCount,
      groupBy: mocks.moodEntryGroupBy,
      aggregate: mocks.moodEntryAggregate,
    },
    $queryRaw: mocks.queryRaw,
  },
}))

const lastRawQuery = (): Prisma.Sql => {
  const call = mocks.queryRaw.mock.calls.at(-1)
  if (!call) throw new Error('$queryRaw was not called')
  return call[0] as Prisma.Sql
}

const MOOD_PREDICATE = `(COALESCE(m."moodSlot" BETWEEN 0 AND 4, false) OR m."descriptor" ~ '[^[:space:]]')`

const originalAdminEmails = process.env.ADMIN_EMAILS

describe('[AdminStatsRepository]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    delete process.env.ADMIN_EMAILS
  })

  afterEach(() => {
    if (originalAdminEmails === undefined) delete process.env.ADMIN_EMAILS
    else process.env.ADMIN_EMAILS = originalAdminEmails
  })

  it('Given getUserOverviewCounts, should issue three counts instead of a findMany', async () => {
    mocks.userCount.mockResolvedValue(0)

    const counts = await new AdminStatsRepository().getUserOverviewCounts()

    expect(mocks.userCount).toHaveBeenCalledTimes(3)
    expect(mocks.userCount).toHaveBeenCalledWith({ where: { email: { notIn: [] } } })
    expect(mocks.userCount).toHaveBeenCalledWith({
      where: { email: { notIn: [] }, onboardedAt: { not: null } },
    })
    expect(mocks.userCount).toHaveBeenCalledWith({
      where: { email: { notIn: [] }, birthDate: { not: null } },
    })
    expect(counts).toEqual({ total: 0, onboarded: 0, withBirthData: 0 })
  })

  it('Given ADMIN_EMAILS, should exclude those emails in count filters', async () => {
    process.env.ADMIN_EMAILS = 'admin@tides.app'
    mocks.userCount.mockResolvedValue(1)

    await new AdminStatsRepository().countUsers()

    expect(mocks.userCount).toHaveBeenCalledWith({
      where: { email: { notIn: ['admin@tides.app'] } },
    })
  })

  it('Given getEntryOverviewCounts, should count with capturedAt thresholds through the user relation', async () => {
    mocks.moodEntryCount.mockResolvedValue(4)
    const since7d = new Date('2026-06-24T00:00:00.000Z')
    const since30d = new Date('2026-06-01T00:00:00.000Z')

    const counts = await new AdminStatsRepository().getEntryOverviewCounts(since7d, since30d)

    expect(mocks.moodEntryCount).toHaveBeenCalledTimes(3)
    expect(mocks.moodEntryCount).toHaveBeenCalledWith({
      where: { user: { email: { notIn: [] } } },
    })
    expect(mocks.moodEntryCount).toHaveBeenCalledWith({
      where: { user: { email: { notIn: [] } }, capturedAt: { gte: since7d } },
    })
    expect(mocks.moodEntryCount).toHaveBeenCalledWith({
      where: { user: { email: { notIn: [] } }, capturedAt: { gte: since30d } },
    })
    expect(counts).toEqual({ total: 4, last7d: 4, last30d: 4 })
  })

  it('Given getActiveUserCounts, should compute dau/wau/mau with distinct-user filtered counts in one query', async () => {
    mocks.queryRaw.mockResolvedValue([{ dau: 1, wau: 2, mau: 3 }])
    const sinceDay = new Date('2026-06-30T00:00:00.000Z')
    const sinceWeek = new Date('2026-06-24T00:00:00.000Z')
    const sinceMonth = new Date('2026-06-01T00:00:00.000Z')

    const counts = await new AdminStatsRepository().getActiveUserCounts(
      sinceDay,
      sinceWeek,
      sinceMonth,
    )

    expect(counts).toEqual({ dau: 1, wau: 2, mau: 3 })
    const query = lastRawQuery()
    expect(query.sql).toContain('COUNT(DISTINCT s."userId")')
    expect(query.values).toEqual([sinceDay, sinceWeek, sinceMonth, sinceMonth])
  })

  it('Given getActiveUserCounts with no session rows, should default to zeros', async () => {
    mocks.queryRaw.mockResolvedValue([])

    const counts = await new AdminStatsRepository().getActiveUserCounts(
      new Date(),
      new Date(),
      new Date(),
    )

    expect(counts).toEqual({ dau: 0, wau: 0, mau: 0 })
  })

  it('Given ADMIN_EMAILS, should append a NOT IN clause to raw aggregate queries', async () => {
    process.env.ADMIN_EMAILS = 'admin@tides.app, tiago@tides.app'
    mocks.queryRaw.mockResolvedValue([])

    await new AdminStatsRepository().getSignupSeries(new Date())

    const query = lastRawQuery()
    expect(query.sql).toContain('u."email" NOT IN')
    expect(query.values).toContain('admin@tides.app')
    expect(query.values).toContain('tiago@tides.app')
  })

  it('Given no ADMIN_EMAILS, should not emit a NOT IN clause in raw queries', async () => {
    mocks.queryRaw.mockResolvedValue([])

    await new AdminStatsRepository().getSignupSeries(new Date())

    expect(lastRawQuery().sql).not.toContain('NOT IN')
  })

  it('Given getLanguageSplit, should groupBy language ordered by count desc', async () => {
    mocks.userGroupBy.mockResolvedValue([
      { language: 'es', _count: { _all: 5 } },
      { language: 'en', _count: { _all: 2 } },
    ])

    const split = await new AdminStatsRepository().getLanguageSplit()

    expect(mocks.userGroupBy).toHaveBeenCalledWith({
      by: ['language'],
      where: { email: { notIn: [] } },
      _count: { _all: true },
      orderBy: { _count: { language: 'desc' } },
    })
    expect(split).toEqual([
      { language: 'es', count: 5 },
      { language: 'en', count: 2 },
    ])
  })

  it('Given getIntensityHistogram, should count intensities bounded to the bucket range, only for entries with a mood', async () => {
    mocks.queryRaw.mockResolvedValue([{ intensity: 3, count: 7 }])

    const histogram = await new AdminStatsRepository().getIntensityHistogram(1, 10)

    const query = lastRawQuery()
    expect(query.sql).toContain('m."intensity" BETWEEN ? AND ?')
    expect(query.sql).toContain(MOOD_PREDICATE)
    expect(query.sql).toContain('GROUP BY m."intensity"')
    expect(query.values).toEqual([1, 10])
    expect(histogram).toEqual([{ intensity: 3, count: 7 }])
  })

  it('Given getIntensityAverage, should average only entries with a mood', async () => {
    mocks.queryRaw.mockResolvedValue([{ avgIntensity: 2.75 }])

    const average = await new AdminStatsRepository().getIntensityAverage()

    expect(lastRawQuery().sql).toContain('AVG(m."intensity")')
    expect(lastRawQuery().sql).toContain(MOOD_PREDICATE)
    expect(average).toBe(2.75)
  })

  it('Given getIntensityAverage with no entry holding a mood, should report no average', async () => {
    mocks.queryRaw.mockResolvedValue([{ avgIntensity: null }])

    expect(await new AdminStatsRepository().getIntensityAverage()).toBeNull()
  })

  it('Given getIntensityTrend, should average only entries with a mood while still counting every entry of the day', async () => {
    mocks.queryRaw.mockResolvedValue([])

    await new AdminStatsRepository().getIntensityTrend(new Date('2026-10-12T00:00:00.000Z'))

    const sql = lastRawQuery().sql.replace(/\s+/g, ' ')
    expect(sql).toContain(`AVG(m."intensity") FILTER (WHERE ${MOOD_PREDICATE})::float8 AS "avgIntensity"`)
    expect(sql).toContain('COUNT(*)::int AS "count"')
    expect(sql).toContain(`HAVING COUNT(*) FILTER (WHERE ${MOOD_PREDICATE}) > 0`)
  })

  it('Given descriptor buckets holding a blank word, should drop the blank buckets and keep the rest as before', async () => {
    mocks.moodEntryGroupBy.mockResolvedValue([
      { descriptor: '', _count: { _all: 4 } },
      { descriptor: 'calm', _count: { _all: 3 } },
      { descriptor: '   ', _count: { _all: 1 } },
      { descriptor: 'inquieto', _count: { _all: 2 } },
    ])

    const counts = await new AdminStatsRepository().getDescriptorCounts()

    expect(mocks.moodEntryGroupBy).toHaveBeenCalledWith({
      by: ['descriptor'],
      where: { user: { email: { notIn: [] } } },
      _count: { _all: true },
    })
    expect(counts).toEqual([
      { descriptor: 'calm', count: 3 },
      { descriptor: 'inquieto', count: 2 },
    ])
  })

  it('Given the mood rule in SQL, should mirror hasMood: a dial slot 0 to 4, or a word that is not blank', () => {
    expect(entryHoldsAMood.sql).toBe(MOOD_PREDICATE)
  })

  it('Given getEntrySeries, should bucket per local day key with a UTC fallback', async () => {
    mocks.queryRaw.mockResolvedValue([])
    const cutoff = new Date('2026-04-02T00:00:00.000Z')

    await new AdminStatsRepository().getEntrySeries(cutoff)

    const query = lastRawQuery()
    expect(query.sql).toContain(`COALESCE(m."localDayKey", to_char(m."capturedAt", 'YYYY-MM-DD'))`)
    expect(query.values).toEqual([cutoff])
  })

  it('Given getRetentionCohorts, should group by ISO week and count eligible/retained per day window in SQL', async () => {
    mocks.queryRaw.mockResolvedValue([])
    const now = new Date('2026-07-01T00:00:00.000Z')

    await new AdminStatsRepository().getRetentionCohorts(now)

    const query = lastRawQuery()
    expect(query.sql).toContain(`to_char("createdAt", 'IYYY-"W"IW')`)
    expect(query.sql).toContain('signup_day + 2 < today')
    expect(query.sql).toContain('signup_day + 7 < today')
    expect(query.sql).toContain('signup_day + 30 < today')
    expect(query.sql).toContain('BOOL_OR')
    expect(query.sql).not.toContain('Session')
    expect(query.sql).not.toContain('AT TIME ZONE')
    expect(query.values).toEqual([now])
  })

  it('Given getUserRows, should page in SQL and project only the sun sign out of natalChart', async () => {
    mocks.queryRaw.mockResolvedValue([])

    await new AdminStatsRepository().getUserRows(50, 10)

    const query = lastRawQuery()
    expect(query.sql).toContain(`NULLIF(u."natalChart" #>> '{positions,sun,sign}', '')`)
    expect(query.sql).not.toMatch(/u\."natalChart",/)
    expect(query.sql).toContain('ORDER BY "lastActiveAt" DESC NULLS LAST')
    expect(query.sql).toContain('LIMIT')
    expect(query.sql).toContain('OFFSET')
    expect(query.values).toEqual([50, 10])
  })

  it('Given getZodiacCounts with no users, should default all counts to zero', async () => {
    mocks.queryRaw.mockResolvedValue([])

    const counts = await new AdminStatsRepository().getZodiacCounts()

    expect(counts).toEqual({ total: 0, withBirthTime: 0, tierFull: 0, tierHalf: 0 })
  })
})
