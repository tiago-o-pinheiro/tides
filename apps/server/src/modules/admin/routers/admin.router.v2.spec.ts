import { FormatRegistry } from '@sinclair/typebox'
import Fastify, { type FastifyInstance } from 'fastify'
import { beforeAll, describe, expect, it, vi } from 'vitest'

FormatRegistry.Set('date-time', (value) => /^\d{4}-\d{2}-\d{2}T/.test(value))
FormatRegistry.Set('date', (value) => /^\d{4}-\d{2}-\d{2}$/.test(value))

const mocks = vi.hoisted(() => ({
  growth: vi.fn(),
  cohorts: vi.fn(),
  engagement: vi.fn(),
  users: vi.fn(),
  pulse: vi.fn(),
}))

vi.mock('../../../services/auth/admin.middleware', () => ({
  adminAuthMiddleware: vi.fn(async () => {}),
}))
vi.mock('../use-cases/get-growth.use-case', () => ({
  GetGrowthUseCase: class {
    execute = mocks.growth
  },
}))
vi.mock('../use-cases/get-cohorts.use-case', () => ({
  GetCohortsUseCase: class {
    execute = mocks.cohorts
  },
}))

vi.mock('../use-cases/get-users.use-case', () => ({
  GetUsersUseCase: class {
    execute = mocks.users
  },
}))

vi.mock('../use-cases/get-engagement.use-case', () => ({
  GetEngagementUseCase: class {
    execute = mocks.engagement
  },
}))

vi.mock('../use-cases/get-pulse.use-case', () => ({
  GetPulseUseCase: class {
    execute = mocks.pulse
  },
}))

const { registerErrorHandler } = await import('../../../server/api-error-handler/api-error-handler')
const { adminRouter } = await import('./admin.router')

const growthBody = {
  asOf: '2026-10-19T16:00:00.000Z',
  range: 30,
  window: { startDay: '2026-09-20', endDay: '2026-10-19' },
  signups: { total: { value: 0, smallSample: true }, series: [] },
  signInMethods: { precedence: [], counts: [] },
  languages: [],
  activation: { minAgeDays: 14, cohortStart: '2026-09-20', cohortEnd: '2026-10-05', smallSample: true, steps: [] },
}

const cohortsBody = {
  asOf: '2026-10-19T16:00:00.000Z',
  weeks: 4,
  currentWeekStart: '2026-10-19',
  cohorts: [],
}

const engagementBody = {
  asOf: '2026-10-19T16:00:00.000Z',
  range: 30,
  window: { startDay: '2026-09-20', endDay: '2026-10-19' },
  suppressionMinPeople: 5,
  checkInsPerWeek: [],
  reflections: { written: 0, empty: 0, total: 0, writtenPct: null },
  gaps: [],
  dreamsPerWeek: [
    { weekStart: '2026-10-05', isoWeek: '2026-W41', partial: false, value: { suppressed: true, count: 4 } },
    { weekStart: '2026-10-12', isoWeek: '2026-W42', partial: false, value: { suppressed: false, count: 9 } },
  ],
  essays: { pinned: 0, dismissed: 0, released: 0 },
  questionSets: [],
  awareness: { hypothesesOffered: { suppressed: true, count: 3 }, claims: [], opportunities: [] },
  memoryRecordsPerWeek: [],
}

const stat = (value: number) => ({ value, smallSample: value < 30 })

const pulseBody = {
  asOf: '2026-10-19T16:00:00.000Z',
  trigger: {
    definition: 'server-active-30d',
    monthlyActiveUsers: 45,
    threshold: 500,
    deadline: '2027-03-01',
    daysRemaining: 133,
  },
  serverActive: { definition: 'server', dau: stat(13), wau: stat(20), mau: stat(45) },
  checkInActive: { definition: 'check-in', dau: stat(9), wau: stat(18), mau: stat(45) },
  stickiness: {
    checkIn: { pct: 18, smallSample: false, days: [] },
    server: { pct: 22, smallSample: false, days: [{ day: '2026-10-19', dau: 11, mau: 49 }] },
    checkInMonth: { pct: 20.7, smallSample: false, averageDau: 9.3 },
  },
  lastSevenDays: {
    window: 'rolling-7d',
    signups: { current: 6, previous: 3 },
    checkIns: { current: 58, previous: 66 },
  },
  attention: {
    oldestActiveVersions: [],
    aiCallsLast7d: 13,
    aiFailuresLast7d: 0,
    fallbackToday: { canned: 4, total: 13 },
    fallbackPrev7d: { canned: 2, total: 82 },
  },
  metricDays: [],
  metricHistoryStartsOn: null,
}

let app: FastifyInstance

beforeAll(async () => {
  mocks.growth.mockImplementation(async (query: { range?: number }) => ({
    ...growthBody,
    range: query.range ?? 30,
  }))
  mocks.cohorts.mockImplementation(async (query: { weeks?: number }) => ({
    ...cohortsBody,
    weeks: query.weeks ?? 12,
  }))
  mocks.engagement.mockResolvedValue(engagementBody)
  mocks.users.mockResolvedValue({ rows: [], total: 0, limit: 50, offset: 0 })
  mocks.pulse.mockResolvedValue(pulseBody)
  app = Fastify()
  registerErrorHandler(app)
  await app.register(adminRouter, { prefix: '/admin' })
  await app.ready()
})

describe('[admin router] v2 query contract', () => {
  it.each([7, 30, 90, 365])('Given range=%s on the wire, should reach the use case as that number', async (range) => {
    const response = await app.inject({ method: 'GET', url: `/admin/growth?range=${range}` })

    expect(response.statusCode).toBe(200)
    expect(mocks.growth).toHaveBeenLastCalledWith({ range })
  })

  it.each(['31', '0', 'abc', '30.5', ''])('Given range=%s, should refuse it before the use case', async (range) => {
    mocks.growth.mockClear()

    const response = await app.inject({ method: 'GET', url: `/admin/growth?range=${range}` })

    expect(response.statusCode).toBe(400)
    expect(mocks.growth).not.toHaveBeenCalled()
  })

  it('Given weeks within 1–26, should pass it through as a number', async () => {
    const response = await app.inject({ method: 'GET', url: '/admin/cohorts?weeks=26' })

    expect(response.statusCode).toBe(200)
    expect(mocks.cohorts).toHaveBeenLastCalledWith({ weeks: 26 })
  })

  it.each(['0', '27', '2.5', 'many'])('Given weeks=%s, should refuse it', async (weeks) => {
    const response = await app.inject({ method: 'GET', url: `/admin/cohorts?weeks=${weeks}` })

    expect(response.statusCode).toBe(400)
  })

  it('Given the legacy routes, should still be registered beside the new ones', () => {
    for (const path of ['/overview', '/retention', '/mood', '/zodiac', '/activity', '/users', '/exploration']) {
      expect(app.hasRoute({ method: 'GET', url: `/admin${path}` })).toBe(true)
    }
  })

  it('Given a pulse, should send the month stickiness beside the older stickiness fields', async () => {
    const response = await app.inject({ method: 'GET', url: '/admin/pulse' })

    expect(response.statusCode).toBe(200)
    expect(response.json().stickiness).toEqual(pulseBody.stickiness)
  })

  it('Given every admin v2 route, should be registered', () => {
    for (const path of ['/pulse', '/growth', '/cohorts', '/engagement', '/features', '/ai-usage', '/clients', '/flags']) {
      expect(app.hasRoute({ method: 'GET', url: `/admin${path}` })).toBe(true)
    }
  })

  it.each(['/engagement', '/ai-usage'])('Given %s with a range off the list, should refuse it', async (path) => {
    const response = await app.inject({ method: 'GET', url: `/admin${path}?range=31` })

    expect(response.statusCode).toBe(400)
  })

  it('Given a suppressed cell that still carries a count, should send the flag alone over the wire', async () => {
    const response = await app.inject({ method: 'GET', url: '/admin/engagement' })

    expect(response.statusCode).toBe(200)
    const body = response.json()
    expect(body.dreamsPerWeek.map((week: { value: unknown }) => week.value)).toEqual([
      { suppressed: true },
      { suppressed: false, count: 9 },
    ])
    expect(body.awareness.hypothesesOffered).toEqual({ suppressed: true })
  })

  it.each(['lastActive', 'createdAt', 'email', 'entries', 'lastSignedIn', 'lastCheckIn', 'entriesLast30d', 'language', 'build'])(
    'Given sort=%s on /users, should pass it through unchanged',
    async (sort) => {
      const response = await app.inject({ method: 'GET', url: `/admin/users?sort=${sort}&direction=asc` })

      expect(response.statusCode).toBe(200)
      expect(mocks.users).toHaveBeenLastCalledWith({ sort, direction: 'asc' })
    },
  )

  it.each(['appVersion', 'Build', 'entriesLast7d', 'build;drop', ''])('Given sort=%s on /users, should refuse it', async (sort) => {
    mocks.users.mockClear()

    const response = await app.inject({ method: 'GET', url: `/admin/users?sort=${encodeURIComponent(sort)}` })

    expect(response.statusCode).toBe(400)
    expect(mocks.users).not.toHaveBeenCalled()
  })
})
