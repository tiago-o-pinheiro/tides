import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { Prisma } from '@prisma/client'
import type { FastifyBaseLogger } from 'fastify'

const mocks = vi.hoisted(() => ({
  oneOffRunUpdateMany: vi.fn(),
  oneOffRunCreate: vi.fn(),
  userFindMany: vi.fn(),
  insightFindMany: vi.fn(),
  dispatchHoroscope: vi.fn(),
  dispatchWeekly: vi.fn(),
}))

vi.mock('../db/prisma', () => ({
  prisma: {
    oneOffRun: {
      updateMany: mocks.oneOffRunUpdateMany,
      create: mocks.oneOffRunCreate,
    },
  },
}))

vi.mock('../../modules/auth/repositories/user.repository', () => ({
  UserRepository: class {
    getMany = mocks.userFindMany
  },
}))

vi.mock('../../modules/insights/repositories/insight-item.repository', () => ({
  InsightItemRepository: class {
    getMany = mocks.insightFindMany
  },
}))

vi.mock('../../modules/insights/use-cases/dispatch-horoscope.use-case', () => ({
  DispatchHoroscopeUseCase: class {
    execute = mocks.dispatchHoroscope
  },
}))

vi.mock('../../modules/insights/use-cases/dispatch-weekly-if-due.use-case', () => ({
  DispatchWeeklyIfDueUseCase: class {
    execute = mocks.dispatchWeekly
  },
}))

const LOCK_TTL_MS = 10 * 60 * 1000
const NOW = new Date('2026-08-17T09:00:00.000Z')

type TestUser = {
  id: string
  language: string
  isPremium: boolean
  trialEndsAt: Date | null
  locationLat: number | null
  locationLng: number | null
  birthDate: Date | null
  birthTime: string | null
  birthPlace: string | null
  birthPlaceLat: number | null
  birthPlaceLng: number | null
  reflectionLens: string
  astrologyEnabled: boolean
  aiReflectionsEnabled: boolean
}

type TestInsight = { userId: string; cadence: string; weeklyWindowKey: string }

let lockStartedAt: Date | null = null
let userTable: TestUser[] = []
let insightTable: TestInsight[] = []

const uniqueConstraintError = (): Prisma.PrismaClientKnownRequestError =>
  new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
    code: 'P2002',
    clientVersion: 'test',
  })

const premium = (id: string, overrides: Partial<TestUser> = {}): TestUser => ({
  id,
  language: 'en',
  isPremium: true,
  trialEndsAt: null,
  locationLat: null,
  locationLng: null,
  birthDate: new Date('1990-06-15T00:00:00.000Z'),
  birthTime: '14:30',
  birthPlace: 'Barcelona, Spain',
  birthPlaceLat: 41.3851,
  birthPlaceLng: 2.1734,
  reflectionLens: 'gestalt',
  astrologyEnabled: true,
  aiReflectionsEnabled: true,
  ...overrides,
})

const logStub = (): FastifyBaseLogger =>
  ({ info: vi.fn(), warn: vi.fn(), error: vi.fn() }) as unknown as FastifyBaseLogger

const loadSweep = async (): Promise<typeof import('./weekly-sweep')> => {
  vi.resetModules()
  return import('./weekly-sweep')
}

const advanceBeyondLock = (): void => {
  vi.setSystemTime(new Date(Date.now() + LOCK_TTL_MS + 60 * 1000))
}

const runTick = async (
  tick: (log: FastifyBaseLogger) => Promise<unknown>,
  log: FastifyBaseLogger = logStub(),
): Promise<unknown> => {
  const pending = tick(log)
  await vi.runAllTimersAsync()
  return pending
}

describe('[runWeeklySweepTick]', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.useFakeTimers()
    vi.setSystemTime(NOW)
    lockStartedAt = null
    userTable = []
    insightTable = []

    mocks.oneOffRunUpdateMany.mockImplementation(
      async ({ where, data }: { where: { startedAt?: { lt: Date } }; data: { startedAt: Date } }) => {
        if (lockStartedAt === null) return { count: 0 }
        if (where.startedAt && lockStartedAt.getTime() >= where.startedAt.lt.getTime()) {
          return { count: 0 }
        }
        lockStartedAt = data.startedAt
        return { count: 1 }
      },
    )
    mocks.oneOffRunCreate.mockImplementation(async () => {
      if (lockStartedAt !== null) throw uniqueConstraintError()
      lockStartedAt = new Date()
      return { id: 'weekly-sweep-lock' }
    })

    mocks.userFindMany.mockImplementation(
      async ({
        where,
        take,
      }: {
        where: {
          OR?: [{ isPremium: boolean }, { trialEndsAt: { gt: Date } }]
          id?: { gt: string }
        }
        take: number
      }) => {
        const cursor = where.id?.gt
        const entitled =
          where.OR === undefined
            ? userTable
            : userTable.filter((user) => {
                const now = where.OR![1].trialEndsAt.gt
                return (
                  user.isPremium ||
                  (user.trialEndsAt !== null && user.trialEndsAt.getTime() > now.getTime())
                )
              })
        return entitled
          .filter((user) => cursor === undefined || user.id > cursor)
          .sort((a, b) => a.id.localeCompare(b.id))
          .slice(0, take)
      },
    )

    mocks.insightFindMany.mockImplementation(
      async ({
        where,
      }: {
        where: {
          userId: { in: string[] }
          cadence: { in: string[] }
          weeklyWindowKey: { in: string[] }
        }
      }) =>
        insightTable.filter(
          (row) =>
            where.userId.in.includes(row.userId) &&
            where.cadence.in.includes(row.cadence) &&
            where.weeklyWindowKey.in.includes(row.weeklyWindowKey),
        ),
    )
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllEnvs()
  })

  it('Given two ticks racing for the lock, should admit exactly one and leave the other a no-op', async () => {
    const { runWeeklySweepTick } = await loadSweep()
    userTable = [premium('user-01')]

    const [first, second] = await Promise.all([
      runTick(runWeeklySweepTick),
      runTick(runWeeklySweepTick),
    ])

    const claimed = [first, second].filter((summary) => summary !== null)
    expect(claimed).toHaveLength(1)
    expect(mocks.userFindMany).toHaveBeenCalledTimes(1)
  })

  it('Given a lock held within its TTL, should decline the tick without scanning a single user', async () => {
    const { runWeeklySweepTick } = await loadSweep()
    lockStartedAt = new Date(NOW.getTime() - 60 * 1000)
    userTable = [premium('user-01')]

    const summary = await runTick(runWeeklySweepTick)

    expect(summary).toBeNull()
    expect(mocks.userFindMany).not.toHaveBeenCalled()
    expect(mocks.dispatchHoroscope).not.toHaveBeenCalled()
  })

  it('Given a lock left stale by a crashed instance, should reclaim it and sweep', async () => {
    const { runWeeklySweepTick } = await loadSweep()
    lockStartedAt = new Date(NOW.getTime() - LOCK_TTL_MS - 1000)
    userTable = [premium('user-01')]

    const summary = await runTick(runWeeklySweepTick)

    expect(summary).toMatchObject({ scanned: 1, dispatched: 2 })
    expect(lockStartedAt?.getTime() ?? 0).toBeGreaterThanOrEqual(NOW.getTime())
  })

  it('Given more work than the per-tick cap allows, should stop at the cap, resume from the cursor next tick, and reset the cursor at the end of the table', async () => {
    const { runWeeklySweepTick } = await loadSweep()
    userTable = Array.from({ length: 25 }, (_, index) =>
      premium(`user-${String(index + 1).padStart(2, '0')}`),
    )
    insightTable = userTable.map((user) => ({
      userId: user.id,
      cadence: 'weekly',
      weeklyWindowKey: '2026-08-10|en',
    }))

    const first = await runTick(runWeeklySweepTick)
    expect(first).toMatchObject({ dispatched: 20 })
    expect(mocks.dispatchHoroscope).toHaveBeenCalledTimes(20)
    expect(mocks.dispatchHoroscope.mock.calls[19]?.[0]).toBe('user-20')

    advanceBeyondLock()
    const second = await runTick(runWeeklySweepTick)
    expect(second).toMatchObject({ dispatched: 5 })
    expect(mocks.userFindMany.mock.calls[1]?.[0]?.where?.id).toEqual({ gt: 'user-20' })

    advanceBeyondLock()
    await runTick(runWeeklySweepTick)
    expect(mocks.userFindMany.mock.calls[2]?.[0]?.where?.id).toBeUndefined()
  })

  it('Given both surfaces already exist for the window, should skip the user without spending an AI call', async () => {
    const { runWeeklySweepTick } = await loadSweep()
    userTable = [premium('user-01')]
    insightTable = [
      { userId: 'user-01', cadence: 'horoscope', weeklyWindowKey: '2026-08-17|en' },
      { userId: 'user-01', cadence: 'weekly', weeklyWindowKey: '2026-08-10|en' },
    ]

    const summary = await runTick(runWeeklySweepTick)

    expect(summary).toMatchObject({ scanned: 1, dispatched: 0, skipped: 2 })
    expect(mocks.dispatchHoroscope).not.toHaveBeenCalled()
    expect(mocks.dispatchWeekly).not.toHaveBeenCalled()
  })

  it('Given a weekly row stored under the legacy bare window key, should treat the surface as present rather than regenerate it', async () => {
    const { runWeeklySweepTick } = await loadSweep()
    userTable = [premium('user-01')]
    insightTable = [{ userId: 'user-01', cadence: 'weekly', weeklyWindowKey: '2026-08-10' }]

    const summary = await runTick(runWeeklySweepTick)

    expect(summary).toMatchObject({ dispatched: 1, skipped: 1 })
    expect(mocks.dispatchWeekly).not.toHaveBeenCalled()
    expect(mocks.dispatchHoroscope).toHaveBeenCalledTimes(1)
  })

  it('Given a premium user with the astrology layer off, should skip the horoscope candidate but still dispatch the weekly reflection', async () => {
    const { runWeeklySweepTick } = await loadSweep()
    userTable = [premium('user-01', { astrologyEnabled: false })]

    const summary = await runTick(runWeeklySweepTick)

    expect(summary).toMatchObject({ dispatched: 1, skipped: 0 })
    expect(mocks.dispatchHoroscope).not.toHaveBeenCalled()
    expect(mocks.dispatchWeekly).toHaveBeenCalledTimes(1)
    expect(mocks.dispatchWeekly.mock.calls[0]?.[0]).toMatchObject({
      userId: 'user-01',
      astrologyEnabled: false,
    })
  })

  it('Given a free user and a trialing user, should sweep only the trialing one', async () => {
    vi.stubEnv('TIDES_PLUS_FREE_WHILE_SMALL', 'false')
    const { runWeeklySweepTick } = await loadSweep()
    userTable = [
      premium('user-01', { isPremium: false }),
      premium('user-02', {
        isPremium: false,
        trialEndsAt: new Date(NOW.getTime() + 3 * 24 * 60 * 60 * 1000),
      }),
      premium('user-03', {
        isPremium: false,
        trialEndsAt: new Date(NOW.getTime() - 1000),
      }),
    ]

    const summary = await runTick(runWeeklySweepTick)

    expect(summary).toMatchObject({ scanned: 1 })
    expect(mocks.dispatchHoroscope).toHaveBeenCalledTimes(1)
    expect(mocks.dispatchHoroscope.mock.calls[0]?.[0]).toBe('user-02')
    expect(mocks.dispatchWeekly.mock.calls[0]?.[0]).toMatchObject({ userId: 'user-02' })
  })

  it('Given TIDES_PLUS_FREE_WHILE_SMALL is off, should keep the OR entitlement predicate in the where clause', async () => {
    vi.stubEnv('TIDES_PLUS_FREE_WHILE_SMALL', 'false')
    const { runWeeklySweepTick } = await loadSweep()
    userTable = [premium('user-01')]

    await runTick(runWeeklySweepTick)

    expect(mocks.userFindMany.mock.calls[0]?.[0]?.where).toMatchObject({
      OR: [{ isPremium: true }, { trialEndsAt: { gt: NOW } }, { foundingMember: true }],
    })
  })

  it('Given TIDES_PLUS_FREE_WHILE_SMALL is on, should drop the entitlement predicate and sweep a free user', async () => {
    vi.stubEnv('TIDES_PLUS_FREE_WHILE_SMALL', 'true')
    const { runWeeklySweepTick } = await loadSweep()
    userTable = [premium('user-01', { isPremium: false, trialEndsAt: null })]

    const summary = await runTick(runWeeklySweepTick)

    expect(mocks.userFindMany.mock.calls[0]?.[0]?.where).not.toHaveProperty('OR')
    expect(summary).toMatchObject({ scanned: 1 })
    expect(mocks.dispatchHoroscope).toHaveBeenCalledTimes(1)
    expect(mocks.dispatchHoroscope.mock.calls[0]?.[0]).toBe('user-01')
  })

  it('Given TIDES_PLUS_FREE_WHILE_SMALL is on and a user with no birth date, should withhold the horoscope candidate while still dispatching the weekly reflection', async () => {
    vi.stubEnv('TIDES_PLUS_FREE_WHILE_SMALL', 'true')
    const { runWeeklySweepTick } = await loadSweep()
    userTable = [
      premium('user-01', {
        isPremium: false,
        trialEndsAt: null,
        birthDate: null,
        birthTime: null,
        birthPlace: null,
        birthPlaceLat: null,
        birthPlaceLng: null,
      }),
    ]

    await runTick(runWeeklySweepTick)

    expect(mocks.dispatchHoroscope).not.toHaveBeenCalled()
    expect(mocks.dispatchWeekly).toHaveBeenCalledTimes(1)
  })

  it('Given TIDES_PLUS_FREE_WHILE_SMALL is on and a birth date with no birth place, should withhold the horoscope candidate the natal chart could not be built from', async () => {
    vi.stubEnv('TIDES_PLUS_FREE_WHILE_SMALL', 'true')
    const { runWeeklySweepTick } = await loadSweep()
    userTable = [
      premium('user-01', {
        isPremium: false,
        trialEndsAt: null,
        birthPlace: null,
        birthPlaceLat: null,
        birthPlaceLng: null,
      }),
    ]

    await runTick(runWeeklySweepTick)

    expect(mocks.dispatchHoroscope).not.toHaveBeenCalled()
  })

  it('Given TIDES_PLUS_FREE_WHILE_SMALL is on and a user carrying natal inputs, should still dispatch the horoscope', async () => {
    vi.stubEnv('TIDES_PLUS_FREE_WHILE_SMALL', 'true')
    const { runWeeklySweepTick } = await loadSweep()
    userTable = [premium('user-01', { isPremium: false, trialEndsAt: null })]

    await runTick(runWeeklySweepTick)

    expect(mocks.dispatchHoroscope).toHaveBeenCalledTimes(1)
    expect(mocks.dispatchHoroscope.mock.calls[0]?.[0]).toBe('user-01')
  })

  it('Given TIDES_PLUS_FREE_WHILE_SMALL is off, should still withhold astrology from an entitled user with no birth data', async () => {
    vi.stubEnv('TIDES_PLUS_FREE_WHILE_SMALL', 'false')
    const { runWeeklySweepTick } = await loadSweep()
    userTable = [
      premium('user-01', {
        birthDate: null,
        birthTime: null,
        birthPlace: null,
        birthPlaceLat: null,
        birthPlaceLng: null,
      }),
    ]

    await runTick(runWeeklySweepTick)

    expect(mocks.dispatchHoroscope).not.toHaveBeenCalled()
    expect(mocks.dispatchWeekly).toHaveBeenCalledTimes(1)
  })

  it('Given TIDES_PLUS_FREE_WHILE_SMALL is on and more than a page of free users, should still paginate by cursor with no entitlement predicate on either page', async () => {
    vi.stubEnv('TIDES_PLUS_FREE_WHILE_SMALL', 'true')
    const { runWeeklySweepTick } = await loadSweep()
    userTable = Array.from({ length: 25 }, (_, index) =>
      premium(`user-${String(index + 1).padStart(2, '0')}`, {
        isPremium: false,
        trialEndsAt: null,
      }),
    )
    insightTable = userTable.map((user) => ({
      userId: user.id,
      cadence: 'weekly',
      weeklyWindowKey: '2026-08-10|en',
    }))

    const first = await runTick(runWeeklySweepTick)
    expect(first).toMatchObject({ dispatched: 20 })
    expect(mocks.userFindMany.mock.calls[0]?.[0]?.where).not.toHaveProperty('OR')

    advanceBeyondLock()
    const second = await runTick(runWeeklySweepTick)
    expect(second).toMatchObject({ dispatched: 5 })
    expect(mocks.userFindMany.mock.calls[1]?.[0]?.where).toMatchObject({ id: { gt: 'user-20' } })
    expect(mocks.userFindMany.mock.calls[1]?.[0]?.where).not.toHaveProperty('OR')
  })

  it('Given a swept user on cbt, should pass lens: cbt to DispatchWeeklyIfDueUseCase.execute', async () => {
    const { runWeeklySweepTick } = await loadSweep()
    userTable = [premium('user-01', { reflectionLens: 'cbt' })]

    await runTick(runWeeklySweepTick)

    expect(mocks.dispatchWeekly.mock.calls[0]?.[0]).toMatchObject({ lens: 'cbt' })
  })

  it('Given a swept user with an unsanctioned stored reflectionLens, should fall back to gestalt', async () => {
    const { runWeeklySweepTick } = await loadSweep()
    userTable = [premium('user-01', { reflectionLens: 'jungian' })]

    await runTick(runWeeklySweepTick)

    expect(mocks.dispatchWeekly.mock.calls[0]?.[0]).toMatchObject({ lens: 'gestalt' })
  })

  it("Given one user's dispatch throwing, should record the failure and carry on through the rest of the tick", async () => {
    const { runWeeklySweepTick } = await loadSweep()
    userTable = [premium('user-01'), premium('user-02')]
    insightTable = userTable.map((user) => ({
      userId: user.id,
      cadence: 'weekly',
      weeklyWindowKey: '2026-08-10|en',
    }))
    mocks.dispatchHoroscope.mockImplementation(async (userId: string) => {
      if (userId === 'user-01') throw new Error('provider exploded')
    })
    const log = logStub()

    const summary = await runTick(runWeeklySweepTick, log)

    expect(summary).toMatchObject({ scanned: 2, dispatched: 1, failed: 1 })
    expect(mocks.dispatchHoroscope).toHaveBeenCalledTimes(2)
    expect(log.error).toHaveBeenCalled()
  })

  it('Given a premium user with AI reflections turned off, should never send their week to the provider, while the sky-only horoscope still goes out', async () => {
    const { runWeeklySweepTick } = await loadSweep()
    userTable = [premium('user-01', { aiReflectionsEnabled: false })]

    const summary = await runTick(runWeeklySweepTick)

    expect(mocks.dispatchWeekly).not.toHaveBeenCalled()
    expect(summary).toMatchObject({ scanned: 1, dispatched: 1, skipped: 1 })
    expect(mocks.dispatchHoroscope).toHaveBeenCalledTimes(1)
  })

  it('Given a trialing user with AI reflections turned off, should withhold the weekly on the trial branch of the premium filter too', async () => {
    const { runWeeklySweepTick } = await loadSweep()
    userTable = [
      premium('user-01', {
        isPremium: false,
        trialEndsAt: new Date(NOW.getTime() + 3 * 24 * 60 * 60 * 1000),
        aiReflectionsEnabled: false,
      }),
    ]

    const summary = await runTick(runWeeklySweepTick)

    expect(mocks.dispatchWeekly).not.toHaveBeenCalled()
    expect(summary).toMatchObject({ scanned: 1, skipped: 1 })
  })

  it('Given a premium user with AI reflections left on, should still dispatch the weekly', async () => {
    const { runWeeklySweepTick } = await loadSweep()
    userTable = [premium('user-01', { aiReflectionsEnabled: true })]

    const summary = await runTick(runWeeklySweepTick)

    expect(mocks.dispatchWeekly).toHaveBeenCalledTimes(1)
    expect(mocks.dispatchWeekly.mock.calls[0]?.[0]).toMatchObject({ userId: 'user-01' })
    expect(summary).toMatchObject({ dispatched: 2, skipped: 0 })
  })

  it('Given the swept page selection, should read aiReflectionsEnabled so the guard has a value to read', async () => {
    const { runWeeklySweepTick } = await loadSweep()
    userTable = [premium('user-01')]

    await runTick(runWeeklySweepTick)

    expect(mocks.userFindMany.mock.calls[0]?.[0]?.select).toMatchObject({
      aiReflectionsEnabled: true,
    })
  })

  it("Given a user west of UTC whose local date is still Sunday, should skip the week they are already in and dispatch only once their own local Monday arrives", async () => {
    const { runWeeklySweepTick } = await loadSweep()
    const newYork = { locationLat: 40.71, locationLng: -74.01 }
    userTable = [premium('user-01', newYork)]
    insightTable = [
      { userId: 'user-01', cadence: 'horoscope', weeklyWindowKey: '2026-08-10|en' },
      { userId: 'user-01', cadence: 'weekly', weeklyWindowKey: '2026-08-03|en' },
    ]

    vi.setSystemTime(new Date('2026-08-17T00:30:00.000Z'))
    const sundayEvening = await runTick(runWeeklySweepTick)

    expect(sundayEvening).toMatchObject({ scanned: 1, dispatched: 0, skipped: 2 })

    insightTable.push({ userId: 'user-01', cadence: 'weekly', weeklyWindowKey: '2026-08-10|en' })
    vi.setSystemTime(new Date('2026-08-17T13:00:00.000Z'))
    const localMonday = await runTick(runWeeklySweepTick)

    expect(localMonday).toMatchObject({ scanned: 1, dispatched: 1, skipped: 1 })
    expect(mocks.dispatchHoroscope).toHaveBeenCalledTimes(1)
    expect(mocks.dispatchHoroscope.mock.calls[0]?.[0]).toBe('user-01')
  })
})
