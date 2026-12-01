import type { Prisma } from '@prisma/client'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const executeRaw = vi.hoisted(() => vi.fn())

vi.mock('../../../services/db/prisma', () => ({ prisma: { $executeRaw: executeRaw } }))

const { AiUsageDayRepository } = await import('./ai-usage-day.repository')

describe('[AiUsageDayRepository.increment]', () => {
  beforeEach(() => {
    executeRaw.mockReset().mockResolvedValue(1)
  })

  it('Given a counter row, should insert it or add to the existing row in one statement', async () => {
    await new AiUsageDayRepository().increment({
      dayKey: '2026-10-19',
      surface: 'mindset',
      provider: 'openai',
      model: 'gpt-4.1-mini',
      calls: 1,
      failures: 0,
      promptTokens: 700,
      completionTokens: 90,
    })

    const query = executeRaw.mock.calls[0]?.[0] as Prisma.Sql
    expect(query.sql).toContain('ON CONFLICT ("day", "surface", "provider", "model") DO UPDATE')
    expect(query.sql).toContain('"calls" = "AiUsageDay"."calls" + EXCLUDED."calls"')
    expect(query.sql).toContain('"failures" = "AiUsageDay"."failures" + EXCLUDED."failures"')
    expect(query.sql).toContain(
      '"promptTokens" = "AiUsageDay"."promptTokens" + EXCLUDED."promptTokens"',
    )
    expect(query.sql).toContain('"audioSeconds" = "AiUsageDay"."audioSeconds" + EXCLUDED."audioSeconds"')
    expect(query.values).toEqual(['2026-10-19', 'mindset', 'openai', 'gpt-4.1-mini', 1, 0, 700, 90, 0])
  })
})
