import { describe, it, expect, vi, beforeEach } from 'vitest'
import { Prisma } from '@prisma/client'
import { UserLocationCellRepository } from './user-location-cell.repository'

const mocks = vi.hoisted(() => ({ queryRaw: vi.fn() }))

vi.mock('../../../services/db/prisma', () => ({
  prisma: { $queryRaw: mocks.queryRaw },
}))

const lastRawQuery = (): Prisma.Sql => {
  const call = mocks.queryRaw.mock.calls.at(-1)
  if (!call) throw new Error('$queryRaw was not called')
  return call[0] as Prisma.Sql
}

const flatSql = (): string => lastRawQuery().sql.replace(/\s+/g, ' ')

describe('[UserLocationCellRepository]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('Given getLocationCensus, should group users onto the cell grid in one query', async () => {
    mocks.queryRaw.mockResolvedValue([])

    await new UserLocationCellRepository().getLocationCensus(0.5, 40)

    expect(mocks.queryRaw).toHaveBeenCalledTimes(1)
    const sql = flatSql()
    expect(sql).toContain('floor(u."locationLat" / ?)::int AS "latCell"')
    expect(sql).toContain('floor(u."locationLng" / ?)::int AS "lngCell"')
    expect(sql).toContain('COUNT(*)::int AS "userCount"')
    expect(sql).toContain('GROUP BY 1, 2')
  })

  it('Given getLocationCensus, should carry the whole located population back with the sampled cells', async () => {
    mocks.queryRaw.mockResolvedValue([])

    await new UserLocationCellRepository().getLocationCensus(0.5, 40)

    expect(flatSql()).toContain('(SUM(COUNT(*)) OVER ())::int AS "locatedUserTotal"')
  })

  it('Given getLocationCensus, should skip users with no saved location', async () => {
    mocks.queryRaw.mockResolvedValue([])

    await new UserLocationCellRepository().getLocationCensus(0.5, 40)

    expect(flatSql()).toContain('WHERE u."locationLat" IS NOT NULL AND u."locationLng" IS NOT NULL')
  })

  it('Given a user who has objected to being counted, should scan them out before either aggregate is taken', async () => {
    mocks.queryRaw.mockResolvedValue([])

    await new UserLocationCellRepository().getLocationCensus(0.5, 40)

    expect(flatSql()).toContain(
      'WHERE u."locationLat" IS NOT NULL AND u."locationLng" IS NOT NULL AND u."roomSkyExcluded" IS NOT TRUE',
    )
  })

  it('Given the objection predicate, should have only one scan for the cells and the population to share', async () => {
    mocks.queryRaw.mockResolvedValue([])

    await new UserLocationCellRepository().getLocationCensus(0.5, 40)

    const sql = flatSql()
    expect(sql.match(/FROM "User"/g)).toHaveLength(1)
    expect(sql.match(/WHERE/g)).toHaveLength(1)
    expect(sql.indexOf('roomSkyExcluded')).toBeLessThan(sql.indexOf('GROUP BY'))
  })

  it('Given the census, should read "User" and no mood table — the room counts people, never what they wrote', async () => {
    mocks.queryRaw.mockResolvedValue([])

    await new UserLocationCellRepository().getLocationCensus(0.5, 40)

    const sql = flatSql()
    expect(sql).toContain('FROM "User" u')
    expect(sql).not.toMatch(/mood/i)
    expect(sql).not.toMatch(/reflection/i)
    expect(sql).not.toMatch(/JOIN/i)
  })

  it('Given a cell size and a cap, should bind both so upstream cost cannot grow with the user count', async () => {
    mocks.queryRaw.mockResolvedValue([])

    await new UserLocationCellRepository().getLocationCensus(0.5, 7)

    const query = lastRawQuery()
    expect(query.sql.replace(/\s+/g, ' ')).toContain('LIMIT ?')
    expect(query.values).toEqual([0.5, 0.5, 7])
  })

  it('Given ties in occupancy, should order deterministically so the global row does not flicker', async () => {
    mocks.queryRaw.mockResolvedValue([])

    await new UserLocationCellRepository().getLocationCensus(0.5, 40)

    expect(flatSql()).toContain('ORDER BY "userCount" DESC, "latCell" ASC, "lngCell" ASC')
  })

  it('Given rows, should return the cells and read the population off the first of them', async () => {
    const rows = [
      { latCell: 82, lngCell: 4, userCount: 120, locatedUserTotal: 300 },
      { latCell: -48, lngCell: -94, userCount: 90, locatedUserTotal: 300 },
    ]
    mocks.queryRaw.mockResolvedValue(rows)

    await expect(
      new UserLocationCellRepository().getLocationCensus(0.5, 40),
    ).resolves.toEqual({ cells: rows, locatedUserTotal: 300 })
  })

  it('Given no rows at all, should report an empty, unpopulated census', async () => {
    mocks.queryRaw.mockResolvedValue(undefined)

    await expect(
      new UserLocationCellRepository().getLocationCensus(0.5, 40),
    ).resolves.toEqual({ cells: [], locatedUserTotal: 0 })
  })
})
