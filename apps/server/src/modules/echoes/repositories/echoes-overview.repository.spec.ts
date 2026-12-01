import { beforeEach, describe, expect, it, vi } from 'vitest'
const query = vi.fn()
const first = vi.fn()
vi.mock('../../../services/db/prisma', () => ({ prisma: { $queryRaw: query, moodEntry: { findFirst: first } } }))
const { EchoesOverviewRepository } = await import('./echoes-overview.repository')

describe('overview indexed reads', () => {
  beforeEach(() => { query.mockReset().mockResolvedValue([]); first.mockReset().mockResolvedValue(null) })
  it.each([['theme', 6], ['person', 8], ['place', 8]] as const)('selects one latest live mention per %s label before its cap', async (kind, cap) => {
    await new EchoesOverviewRepository().latestForKind('owner', kind, cap)
    const [parts, ...values] = query.mock.calls[0]!
    const sql = parts.join('?')
    expect(sql).toContain('CROSS JOIN LATERAL')
    expect(sql).toContain('m."labelId" = l."id"')
    expect(sql).toContain('m."removedAt" IS NULL AND m."staleAt" IS NULL')
    expect(sql).toContain('e."safetyFlag" = false')
    expect(sql).toContain('position(m."span" in e."reflection") > 0')
    expect(sql).toContain('f."themes" ? l."key"')
    for (const alias of ['m', 'e', 'f', 'l']) expect(sql).toContain(`${alias}."userId" = ?`)
    expect(sql).toContain('ORDER BY m."capturedAt" DESC, m."id" ASC')
    expect(sql).toContain('LIMIT 1')
    expect(values.slice(-2)).toEqual([kind, cap])
    expect(query).toHaveBeenCalledTimes(1)
  })
  it('uses the user/civil-day index and never guesses a legacy day key', async () => {
    expect(await new EchoesOverviewRepository().firstDayKey('owner')).toBeNull()
    expect(first).toHaveBeenCalledWith({ where: { userId: 'owner', localDayKey: { not: null } }, orderBy: { localDayKey: 'asc' }, select: { localDayKey: true } })
  })
})
