import type { Models } from '@tides/models'

const stat = (value: number): Models.AdminStat => ({ value, smallSample: value < 30 })

export const pulseFixture = (overrides: Partial<Models.AdminPulse> = {}): Models.AdminPulse => ({
  asOf: '2026-10-19T12:00:00.000Z',
  trigger: {
    definition: 'server-active-30d',
    monthlyActiveUsers: 142,
    threshold: 500,
    deadline: '2027-03-01',
    daysRemaining: 133,
  },
  serverActive: { definition: 'server', dau: stat(23), wau: stat(71), mau: stat(142) },
  checkInActive: { definition: 'check-in', dau: stat(12), wau: stat(40), mau: stat(61) },
  stickiness: {
    checkIn: { pct: 14.2, smallSample: false, days: [] },
    server: { pct: 18.3, smallSample: false, days: [] },
    checkInMonth: { pct: 19.7, smallSample: false, averageDau: 12 },
  },
  lastSevenDays: {
    window: 'rolling-7d',
    signups: { current: 36, previous: 28 },
    checkIns: { current: 210, previous: 205 },
  },
  attention: {
    oldestActiveVersions: [],
    aiCallsLast7d: 400,
    aiFailuresLast7d: 4,
    fallbackToday: { canned: 1, total: 58 },
    fallbackPrev7d: { canned: 8, total: 400 },
  },
  metricDays: [],
  metricHistoryStartsOn: null,
  ...overrides,
})

export const clientRow = (
  platform: string,
  appVersion: string | null,
  users: number,
): Models.AdminClientRow => ({
  platform,
  appVersion,
  users: stat(users),
  firstSeenAt: appVersion === null ? null : '2026-10-10T08:00:00.000Z',
  lastSeenAt: appVersion === null ? null : '2026-10-19T08:00:00.000Z',
})

export const clientsFixture = (rows: Models.AdminClientRow[]): Models.AdminClients => ({
  asOf: '2026-10-19T12:00:00.000Z',
  windowDays: 30,
  serverActive: rows.reduce((sum, row) => sum + row.users.value, 0),
  rows,
  oldestActive: [],
})

export const flagFixture = (overrides: Partial<Models.AdminFlag>): Models.AdminFlag => ({
  key: 'tidesPlusFreeWhileSmall',
  env: 'TIDES_PLUS_FREE_WHILE_SMALL',
  type: 'boolean',
  default: false,
  effective: true,
  source: 'env',
  class: 'guarded',
  meaning: 'Gives everyone Tides+ free until the reactivation trigger is met.',
  lockedReason: null,
  ...overrides,
})
