import { describe, expect, it, vi } from 'vitest'
const query = vi.fn(async () => [])
vi.mock('../../../services/db/prisma', () => ({ prisma: { $queryRaw: query } }))
const { OpenThreadsRepository } = await import('./open-threads.repository')

describe('open thread eligibility', () => {
  it('scopes every source, uses source age for offers and chosen age for kept, suppresses terminal and stale sources, and never writes', async () => {
    const since = new Date('2026-10-15T10:00:00Z')
    const now = new Date('2026-10-29T10:00:00Z')
    await new OpenThreadsRepository().list('u', since, now)
    const [parts, ...values] = query.mock.calls[0]! as unknown as [string[], ...unknown[]]
    const sql = parts.join('?')
    expect(sql).toContain('e."userId" = ? AND e."safetyFlag" = false')
    expect(sql).toContain('f."userId" = ?')
    expect(sql).toContain('f."sourceTextHash" = md5(e."reflection")')
    expect(sql).toContain('f."sourceTextHash" IS NULL AND e."updatedAt" <= f."createdAt"')
    expect(sql).toContain('t."id" IS NULL AND e."capturedAt" >= ?')
    expect(sql).toContain('t."chosenAt" >= ?')
    expect(sql).toContain('t."declinedAt" IS NULL')
    expect(sql).toContain('t."droppedAt" IS NULL AND t."resumedAt" IS NULL')
    expect(sql).toContain('LIMIT 30')
    expect(values.filter((v) => v === since)).toHaveLength(3)
    expect(sql).not.toMatch(/\b(INSERT|UPDATE|DELETE)\b/)
  })
})
