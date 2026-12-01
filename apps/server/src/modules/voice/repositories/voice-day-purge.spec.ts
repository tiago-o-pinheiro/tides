import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({ execute: vi.fn(async (..._args: unknown[]) => 0) }))

vi.mock('../../../services/db/prisma', () => ({ prisma: { $executeRaw: mocks.execute } }))

import { VoiceGlobalDayRepository } from './voice-global-day.repository'
import { VoiceLeaseRepository } from './voice-lease.repository'
import { VoiceUsageDayRepository } from './voice-usage-day.repository'

const sqlOf = (): string => (mocks.execute.mock.calls[0]?.[0] as unknown as { sql: string }).sql.replace(/\s+/g, ' ')
const valuesOf = (): unknown[] => (mocks.execute.mock.calls[0]?.[0] as unknown as { values: unknown[] }).values

describe('[voice purge]', () => {
  beforeEach(() => {
    mocks.execute.mockClear()
  })

  it.each([
    ['personal', () => new VoiceUsageDayRepository().purgeStale()],
    ['global', () => new VoiceGlobalDayRepository().purgeStale()],
    ['lease', () => new VoiceLeaseRepository().purgeStale()],
  ] as const)('Given the %s purge, should take today from the database clock and never from the app clock', async (_label, purge) => {
    await purge()

    expect(sqlOf()).toContain("(now() AT TIME ZONE 'utc')::date")
    expect(valuesOf().every((value) => typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value))).toBe(true)
  })

  it('Given the global rows, should delete earlier days', async () => {
    await new VoiceGlobalDayRepository().purgeStale()
    expect(sqlOf()).toContain('DELETE FROM "VoiceGlobalDay" WHERE "day" < (now() AT TIME ZONE \'utc\')::date')
  })

  it('Given the personal rows, should keep an earlier day while its lease flag is live, and drop everything older than yesterday', async () => {
    await new VoiceUsageDayRepository().purgeStale()
    const sql = sqlOf()

    expect(sql).toContain('"day" < (now() AT TIME ZONE \'utc\')::date')
    expect(sql).toContain('"inFlightSince" IS NULL OR "inFlightSince" <= now() - make_interval(secs => ?)')
    expect(sql).toContain('OR "day" < (now() AT TIME ZONE \'utc\')::date - 1')
    expect(valuesOf()).toEqual([600])
  })

  it('Given the leases, should delete an earlier day only once settled or expired, so a live straddling lease stays', async () => {
    await new VoiceLeaseRepository().purgeStale()
    const sql = sqlOf()

    expect(sql).toContain('"day" < (now() AT TIME ZONE \'utc\')::date')
    expect(sql).toContain('"settledAt" IS NOT NULL OR "admittedAt" < now() - make_interval(secs => ?)')
    expect(valuesOf()).toEqual([600])
  })
})
