import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  query: vi.fn(),
  execute: vi.fn(),
  transactions: 0,
  rolledBack: 0,
}))

vi.mock('../../../services/db/prisma', () => ({
  prisma: {
    $transaction: async <T>(work: (tx: { $queryRaw: typeof mocks.query; $executeRaw: typeof mocks.execute }) => Promise<T>): Promise<T> => {
      mocks.transactions += 1
      try {
        return await work({ $queryRaw: mocks.query, $executeRaw: mocks.execute })
      } catch (error) {
        mocks.rolledBack += 1
        throw error
      }
    },
  },
}))

import { VoiceLedgerRepository } from './voice-ledger.repository'

const sqlOf = (call: unknown[]): string => (call[0] as { sql: string }).sql.replace(/\s+/g, ' ').trim()
const queries = (): string[] => mocks.query.mock.calls.map(sqlOf)
const executes = (): string[] => mocks.execute.mock.calls.map(sqlOf)
const reservations = (): number => executes().filter((sql) => sql.startsWith('UPDATE') && sql.includes('"seconds" + ')).length

type Admission = {
  day: string
  global: { seconds: number } | null
  person?: { seconds: number } | null
  busy?: boolean
  live?: number
  updates?: [number, number]
}

const script = (attempts: Admission[]) => {
  mocks.query.mockReset()
  mocks.execute.mockReset().mockResolvedValue(1)
  for (const attempt of attempts) {
    mocks.query.mockResolvedValueOnce([{ locked: '' }]).mockResolvedValueOnce([{ day: attempt.day, instant: instantOf(attempt.day) }])
    mocks.query.mockResolvedValueOnce(attempt.global === null ? [] : [attempt.global])
    if (attempt.global === null) continue
    mocks.query.mockResolvedValueOnce(attempt.person === null ? [] : [attempt.person ?? { seconds: 0 }])
    if (attempt.person === null) continue
    mocks.query.mockResolvedValueOnce([{ busy: attempt.busy ?? false }]).mockResolvedValueOnce([{ live: attempt.live ?? 0 }])
    mocks.query.mockResolvedValueOnce([{ id: 'lease-1' }])
    const [globalMatched, personalMatched] = attempt.updates ?? [1, 1]
    mocks.execute.mockResolvedValueOnce(1).mockResolvedValueOnce(1).mockResolvedValueOnce(1)
    mocks.execute.mockResolvedValueOnce(globalMatched)
    if (globalMatched === 1) mocks.execute.mockResolvedValueOnce(personalMatched)
  }
}

const present = { seconds: 0 }
const instantOf = (day: string): Date => new Date(`${day}T12:00:00.000Z`)

describe('[VoiceLedgerRepository.admit]', () => {
  beforeEach(() => {
    mocks.transactions = 0
    mocks.rolledBack = 0
  })

  it('Given room, should take the lock timeout, the advisory lock and the DB-clock day, lock global then personal, and insert a lease', async () => {
    script([{ day: '2026-11-13', global: { seconds: 500 }, person: { seconds: 40 } }])

    const result = await new VoiceLedgerRepository().admit('u1', 40, 900, 120000, 4)

    expect(result).toEqual({ outcome: 'admitted', day: '2026-11-13', leaseId: 'lease-1' })
    expect(executes()[0]).toContain("SET LOCAL lock_timeout = '2000ms'")
    const selects = queries()
    expect(selects[0]).toContain('pg_advisory_xact_lock')
    expect(selects[1]).toContain('clock_timestamp()')
    expect(selects[1]).toContain("AT TIME ZONE 'utc'")
    expect(selects[1]?.match(/clock_timestamp\(\)/g)).toHaveLength(1)
    expect(selects[2]).toContain('"VoiceGlobalDay"')
    expect(selects[2]).toContain('FOR UPDATE')
    expect(selects[3]).toContain('"VoiceUsageDay"')
    expect(selects[3]).toContain('FOR UPDATE')
    expect(selects[6]).toContain('INSERT INTO "VoiceLease"')
    expect(mocks.transactions).toBe(1)
    expect(reservations()).toBe(2)
  })

  it('Given a person with a live lease on any day, should check every one of their rows against one admission instant, with no day restriction', async () => {
    script([{ day: '2026-11-13', global: present, person: present, busy: true }])

    const result = await new VoiceLedgerRepository().admit('u1', 40, 900, 120000, 4)

    expect(result.outcome).toBe('person-busy')
    const busy = mocks.query.mock.calls[4] as unknown[]
    const busySql = sqlOf(busy)
    expect(busySql).toContain('"inFlightSince" > ?::timestamptz - make_interval(secs => ?)')
    expect(busySql).not.toContain('"day"')
    expect((busy[0] as { values: unknown[] }).values).toEqual(['u1', instantOf('2026-11-13'), 600])
    expect(reservations()).toBe(0)
  })

  it('Given a transaction that began before midnight and a call admitted after it, should judge both against the clock read after the lock, never the transaction start', async () => {
    script([{ day: '2026-11-13', global: present, person: present, live: 4 }])
    await new VoiceLedgerRepository().admit('u1', 40, 900, 120000, 4)

    const everything = queries().join(' ')
    expect(everything).not.toMatch(/\bnow\(\)/)
    const counted = mocks.query.mock.calls[5] as unknown[]
    expect((counted[0] as { values: unknown[] }).values).toEqual([instantOf('2026-11-13'), 600])
  })

  it('Given an admission, should stamp the person flag and the lease with that same instant', async () => {
    script([{ day: '2026-11-13', global: present, person: present }])
    await new VoiceLedgerRepository().admit('u1', 40, 900, 120000, 4)

    const instant = instantOf('2026-11-13')
    const personalUpdate = mocks.execute.mock.calls.find((call) => sqlOf(call).includes('"inFlightSince" = ?::timestamptz')) as unknown[]
    expect((personalUpdate[0] as { values: unknown[] }).values).toContainEqual(instant)
    const insert = mocks.query.mock.calls.find((call) => sqlOf(call).includes('INSERT INTO "VoiceLease"')) as unknown[]
    expect(sqlOf(insert)).toContain('"admittedAt"')
    expect((insert[0] as { values: unknown[] }).values).toContainEqual(instant)
  })

  it('Given live leases at the limit, should count unsettled unexpired leases of every day, so yesterday\'s calls count at the midnight straddle', async () => {
    script([{ day: '2026-11-13', global: present, person: present, live: 4 }])

    const result = await new VoiceLedgerRepository().admit('u1', 40, 900, 120000, 4)

    expect(result.outcome).toBe('server-busy')
    const countQuery = queries()[5] ?? ''
    expect(countQuery).toContain('"VoiceLease"')
    expect(countQuery).toContain('"settledAt" IS NULL')
    expect(countQuery).toContain('"admittedAt" > ?::timestamptz - make_interval(secs => ?)')
    expect(countQuery).not.toContain('"day"')
  })

  it.each([
    ['the personal cap would be passed', { seconds: 0 }, { seconds: 880 }, 'personal-cap'],
    ['the global ceiling would be passed', { seconds: 119990 }, { seconds: 0 }, 'global-cap'],
  ] as const)('Given %s, should refuse before writing any reservation or lease', async (_label, global, person, expected) => {
    script([{ day: '2026-11-12', global, person }])

    expect((await new VoiceLedgerRepository().admit('u1', 40, 900, 120000, 4)).outcome).toBe(expected)
    expect(reservations()).toBe(0)
    expect(queries().some((sql) => sql.includes('INSERT INTO "VoiceLease"'))).toBe(false)
  })

  it('Given the global row vanishing before its lock, should roll back, re-read the day and admit against it on the retry', async () => {
    script([
      { day: '2026-11-12', global: null },
      { day: '2026-11-13', global: present, person: present },
    ])

    const result = await new VoiceLedgerRepository().admit('u1', 40, 900, 120000, 4)

    expect(result).toEqual({ outcome: 'admitted', day: '2026-11-13', leaseId: 'lease-1' })
    expect(mocks.rolledBack).toBe(1)
  })

  it('Given the personal row vanishing before its lock, should roll back and retry the whole admission', async () => {
    script([
      { day: '2026-11-12', global: present, person: null },
      { day: '2026-11-13', global: present, person: present },
    ])

    expect((await new VoiceLedgerRepository().admit('u1', 40, 900, 120000, 4)).outcome).toBe('admitted')
    expect(mocks.rolledBack).toBe(1)
  })

  it('Given a row staying missing on the retry, should fail closed with nothing reserved', async () => {
    script([
      { day: '2026-11-12', global: null },
      { day: '2026-11-12', global: null },
    ])

    expect(await new VoiceLedgerRepository().admit('u1', 40, 900, 120000, 4)).toEqual({ outcome: 'server-busy', day: '2026-11-12', leaseId: null })
    expect(mocks.rolledBack).toBe(2)
  })

  it.each([
    ['global', [0, 1] as [number, number]],
    ['personal', [1, 0] as [number, number]],
  ])('Given the %s update matching no row, should never report admitted', async (_label, updates) => {
    script([
      { day: '2026-11-12', global: present, person: present, updates },
      { day: '2026-11-12', global: present, person: present, updates },
    ])

    expect((await new VoiceLedgerRepository().admit('u1', 40, 900, 120000, 4)).outcome).toBe('server-busy')
    expect(mocks.rolledBack).toBe(2)
  })

  it('Given a lock timeout or any other database error, should surface it rather than retry', async () => {
    mocks.query.mockReset().mockRejectedValueOnce(Object.assign(new Error('lock'), { code: 'P2028' }))
    mocks.execute.mockReset().mockResolvedValue(1)

    await expect(new VoiceLedgerRepository().admit('u1', 40, 900, 120000, 4)).rejects.toMatchObject({ code: 'P2028' })
    expect(mocks.transactions).toBe(1)
  })
})

describe('[VoiceLedgerRepository.settle]', () => {
  beforeEach(() => {
    mocks.transactions = 0
    mocks.rolledBack = 0
    mocks.execute.mockReset().mockResolvedValue(1)
  })

  const lease = { day: '2026-11-12', admittedAt: new Date('2026-11-12T10:00:00.000Z') }

  it('Given a live lease, should take the lease row, then global, then personal, and apply the delta once', async () => {
    mocks.query.mockReset().mockResolvedValueOnce([lease]).mockResolvedValueOnce([{ seconds: 40 }]).mockResolvedValueOnce([{ seconds: 40 }])

    expect(await new VoiceLedgerRepository().settle('lease-1', 'u1', 268)).toEqual({ applied: true, globalMissing: false })

    const statements = queries()
    expect(statements[0]).toContain('UPDATE "VoiceLease" SET "settledAt" = clock_timestamp()')
    expect(statements[0]).toContain('"settledAt" IS NULL')
    expect(statements[1]).toContain('"VoiceGlobalDay"')
    expect(statements[2]).toContain('"VoiceUsageDay"')
    expect(executes()[0]).toContain("SET LOCAL lock_timeout")
    expect(executes().filter((sql) => sql.startsWith('UPDATE')).map((sql) => (sql.includes('"VoiceGlobalDay"') ? 'global' : 'personal'))).toEqual(['global', 'personal'])
    expect(executes().find((sql) => sql.includes('"VoiceUsageDay"') && sql.startsWith('UPDATE'))).toContain('"inFlightSince" <= ? THEN NULL')
  })

  it('Given a replay of an already settled lease, should commit a no-op without touching any counter', async () => {
    mocks.query.mockReset().mockResolvedValueOnce([])

    expect(await new VoiceLedgerRepository().settle('lease-1', 'u1', 268)).toEqual({ applied: false, globalMissing: false })
    expect(executes().filter((sql) => sql.startsWith('UPDATE'))).toHaveLength(0)
    expect(mocks.query).toHaveBeenCalledTimes(1)
  })

  it('Given an account deleted mid-call, should skip the personal part and still apply the global part', async () => {
    mocks.query.mockReset().mockResolvedValueOnce([lease]).mockResolvedValueOnce([{ seconds: 40 }]).mockResolvedValueOnce([])

    expect(await new VoiceLedgerRepository().settle('lease-1', 'u1', -40)).toEqual({ applied: true, globalMissing: false })
    expect(executes().filter((sql) => sql.startsWith('UPDATE')).every((sql) => sql.includes('"VoiceGlobalDay"'))).toBe(true)
  })

  it('Given the global row purged, should still mark the lease settled and report it, still clearing the personal flag', async () => {
    mocks.query.mockReset().mockResolvedValueOnce([lease]).mockResolvedValueOnce([]).mockResolvedValueOnce([{ seconds: 40 }])

    expect(await new VoiceLedgerRepository().settle('lease-1', 'u1', 0)).toEqual({ applied: true, globalMissing: true })
    expect(executes().filter((sql) => sql.startsWith('UPDATE')).some((sql) => sql.includes('"VoiceUsageDay"'))).toBe(true)
  })

  it('Given a lock timeout while settling, should roll the whole settlement back, including the lease mark, so a retry can apply it', async () => {
    mocks.query.mockReset().mockResolvedValueOnce([lease]).mockRejectedValueOnce(Object.assign(new Error('lock'), { code: 'P2028' }))

    await expect(new VoiceLedgerRepository().settle('lease-1', 'u1', 5)).rejects.toMatchObject({ code: 'P2028' })
    expect(mocks.rolledBack).toBe(1)
  })
})
