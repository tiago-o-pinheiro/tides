import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Prisma } from '@prisma/client'
import { AdminUsersRepository } from './admin-users.repository'
const mocks = vi.hoisted(() => ({ queryRaw: vi.fn(), transaction: vi.fn() }))
vi.mock('../../../services/db/prisma', () => ({
  prisma: {
    $queryRaw: mocks.queryRaw,
    $transaction: mocks.transaction,
  },
}))
vi.mock('../../../services/auth/config', () => ({
  adminEmails: () => new Set(['owner@tides.app']),
}))
const now = new Date('2026-09-20T12:00:00Z')

describe('[AdminUsersRepository]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.queryRaw.mockResolvedValue([])
    mocks.transaction.mockResolvedValue([[], [{ total: 125 }]])
  })
  it('Given page two and a literal search, should apply the same filters before counting and paging', async () => {
    const search = "x%_' OR true --"
    const result = await new AdminUsersRepository().getPage(
      { search, filter: 'no-check-in', limit: 50, offset: 50, sort: 'entries', direction: 'asc' },
      now,
    )
    expect(result).toEqual({ rows: [], total: 125 })
    const [page, count] = mocks.queryRaw.mock.calls.map(([query]) => query as Prisma.Sql)
    expect(page!.values).toContain(search)
    expect(page!.sql).not.toContain(search)
    expect(page!.sql).toContain('position(lower(?) in lower(u."email"))')
    expect(page!.sql).toContain('ORDER BY "entryCount" ASC NULLS LAST, id ASC')
    expect(page!.values.slice(-2)).toEqual([50, 50])
    for (const query of [page!, count!]) {
      expect(query.sql).toContain('AND "entryCount" = 0')
      expect(query.values).toContain('owner@tides.app')
      expect(query.sql).not.toContain('reflection')
      expect(query.sql).not.toContain('intensity')
    }
    expect(mocks.transaction).toHaveBeenCalledWith(expect.any(Array), {
      isolationLevel: 'RepeatableRead',
    })
  })
  it('Given an activity filter, should filter the whole population using an exact rolling cutoff', async () => {
    await new AdminUsersRepository().getPage({ filter: 'active' }, now)
    const query = mocks.queryRaw.mock.calls[0]![0] as Prisma.Sql
    expect(query.sql).toContain('"lastActiveAt" >=')
    expect(query.values).toContainEqual(new Date('2026-09-13T12:00:00Z'))
    expect(query.sql).toContain('u."lastSignedInAt"')
    expect(query.sql).not.toContain('MAX(s."createdAt")')
  })
  it.each([
    ['entriesLast30d', '"entriesLast30d"'],
    ['language', '"language"'],
    [
      'build',
      `CASE WHEN "build" ~ '^[0-9]{1,4}[.][0-9]{1,4}[.][0-9]{1,4}$' THEN string_to_array("build", '.')::int[] END`,
    ],
  ] as const)('Given sort=%s, should order by it with people lacking one last in both directions', async (sort, expression) => {
    for (const direction of ['asc', 'desc'] as const) {
      mocks.queryRaw.mockClear()
      await new AdminUsersRepository().getPage({ sort, direction, limit: 25, offset: 0 }, now)
      const page = mocks.queryRaw.mock.calls[0]![0] as Prisma.Sql
      expect(page.sql).toContain(`ORDER BY ${expression} ${direction.toUpperCase()} NULLS LAST, id ASC`)
      expect(page.values.slice(-2)).toEqual([25, 0])
    }
  })
  it('Given no sort, should keep ordering by last activity, newest first', async () => {
    await new AdminUsersRepository().getPage({}, now)
    const page = mocks.queryRaw.mock.calls[0]![0] as Prisma.Sql
    expect(page.sql).toContain('ORDER BY "lastActiveAt" DESC NULLS LAST, id ASC')
  })
})
