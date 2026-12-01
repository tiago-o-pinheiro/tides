import { Type, type Static } from '@sinclair/typebox'

const DateTime = Type.String({ format: 'date-time' })
const Day = Type.String({ format: 'date' })
const Count = Type.Integer({ minimum: 0 })
const NullablePct = Type.Union([Type.Number(), Type.Null()])

export const AdminRange = Type.Union([
  Type.Literal(7),
  Type.Literal(30),
  Type.Literal(90),
  Type.Literal(365),
])
export type AdminRange = Static<typeof AdminRange>

export const AdminRangeQuery = Type.Object({ range: Type.Optional(AdminRange) })
export type AdminRangeQuery = Static<typeof AdminRangeQuery>

export const AdminCohortsQuery = Type.Object({
  weeks: Type.Optional(Type.Integer({ minimum: 1, maximum: 26 })),
})
export type AdminCohortsQuery = Static<typeof AdminCohortsQuery>

export const AdminStat = Type.Object({ value: Count, smallSample: Type.Boolean() })
export type AdminStat = Static<typeof AdminStat>

export const AdminSuppressibleCount = Type.Union([
  Type.Object({ suppressed: Type.Literal(false), count: Count }),
  Type.Object({ suppressed: Type.Literal(true) }),
])
export type AdminSuppressibleCount = Static<typeof AdminSuppressibleCount>

export const AdminDayWindow = Type.Object({ startDay: Day, endDay: Day })
export type AdminDayWindow = Static<typeof AdminDayWindow>

export const AdminDayCount = Type.Object({ date: Day, count: Count })
export type AdminDayCount = Static<typeof AdminDayCount>

export const AdminKeyCount = Type.Object({ key: Type.String(), count: Count })
export type AdminKeyCount = Static<typeof AdminKeyCount>

export const AdminActiveCounts = Type.Object({
  definition: Type.String(),
  dau: AdminStat,
  wau: AdminStat,
  mau: AdminStat,
})
export type AdminActiveCounts = Static<typeof AdminActiveCounts>

export const AdminStickinessDay = Type.Object({ day: Day, dau: Count, mau: Count })
export type AdminStickinessDay = Static<typeof AdminStickinessDay>

export const AdminStickiness = Type.Object({
  pct: NullablePct,
  smallSample: Type.Boolean(),
  days: Type.Array(AdminStickinessDay),
})
export type AdminStickiness = Static<typeof AdminStickiness>

export const AdminCheckInMonthStickiness = Type.Object({
  pct: NullablePct,
  smallSample: Type.Boolean(),
  averageDau: Type.Number({ minimum: 0 }),
})
export type AdminCheckInMonthStickiness = Static<typeof AdminCheckInMonthStickiness>

export const AdminPeriodCompare = Type.Object({ current: Count, previous: Count })
export type AdminPeriodCompare = Static<typeof AdminPeriodCompare>

export const AdminVersionUsers = Type.Object({
  platform: Type.String(),
  appVersion: Type.String(),
  users: AdminStat,
})
export type AdminVersionUsers = Static<typeof AdminVersionUsers>

export const AdminMetricDay = Type.Object({
  day: Day,
  serverDau: Count,
  serverWau: Count,
  serverMau: Count,
})
export type AdminMetricDay = Static<typeof AdminMetricDay>

export const AdminFallbackTotals = Type.Object({ canned: Count, total: Count })
export type AdminFallbackTotals = Static<typeof AdminFallbackTotals>

export const AdminPulse = Type.Object({
  asOf: DateTime,
  trigger: Type.Object({
    definition: Type.Literal('server-active-30d'),
    monthlyActiveUsers: Count,
    threshold: Count,
    deadline: Day,
    daysRemaining: Count,
  }),
  serverActive: AdminActiveCounts,
  checkInActive: AdminActiveCounts,
  stickiness: Type.Object({
    checkIn: AdminStickiness,
    server: AdminStickiness,
    checkInMonth: AdminCheckInMonthStickiness,
  }),
  lastSevenDays: Type.Object({
    window: Type.Literal('rolling-7d'),
    signups: AdminPeriodCompare,
    checkIns: AdminPeriodCompare,
  }),
  attention: Type.Object({
    oldestActiveVersions: Type.Array(AdminVersionUsers),
    aiCallsLast7d: Count,
    aiFailuresLast7d: Count,
    fallbackToday: AdminFallbackTotals,
    fallbackPrev7d: AdminFallbackTotals,
  }),
  metricDays: Type.Array(AdminMetricDay),
  metricHistoryStartsOn: Type.Union([Day, Type.Null()]),
})
export type AdminPulse = Static<typeof AdminPulse>

export const AdminActivationStepKey = Type.Union([
  Type.Literal('signed-up'),
  Type.Literal('onboarded'),
  Type.Literal('first-check-in'),
  Type.Literal('second-day'),
  Type.Literal('seventh-check-in'),
])
export type AdminActivationStepKey = Static<typeof AdminActivationStepKey>

export const AdminActivationStep = Type.Object({
  step: AdminActivationStepKey,
  count: Count,
  conversionPct: NullablePct,
})
export type AdminActivationStep = Static<typeof AdminActivationStep>

export const AdminSignInMethod = Type.Union([
  Type.Literal('apple'),
  Type.Literal('google'),
  Type.Literal('email'),
  Type.Literal('unknown'),
])
export type AdminSignInMethod = Static<typeof AdminSignInMethod>

export const AdminGrowth = Type.Object({
  asOf: DateTime,
  range: AdminRange,
  window: AdminDayWindow,
  signups: Type.Object({ total: AdminStat, series: Type.Array(AdminDayCount) }),
  signInMethods: Type.Object({
    precedence: Type.Array(AdminSignInMethod),
    counts: Type.Array(Type.Object({ method: AdminSignInMethod, count: Count })),
  }),
  languages: Type.Array(AdminKeyCount),
  activation: Type.Object({
    minAgeDays: Count,
    cohortStart: Day,
    cohortEnd: Day,
    smallSample: Type.Boolean(),
    steps: Type.Array(AdminActivationStep),
  }),
})
export type AdminGrowth = Static<typeof AdminGrowth>

export const AdminCohortCell = Type.Object({ week: Count, retained: Count })
export type AdminCohortCell = Static<typeof AdminCohortCell>

export const AdminCohort = Type.Object({
  isoWeek: Type.String(),
  weekStart: Day,
  n: Count,
  smallSample: Type.Boolean(),
  cells: Type.Array(AdminCohortCell),
})
export type AdminCohort = Static<typeof AdminCohort>

export const AdminCohorts = Type.Object({
  asOf: DateTime,
  weeks: Type.Integer({ minimum: 1, maximum: 26 }),
  currentWeekStart: Day,
  cohorts: Type.Array(AdminCohort),
})
export type AdminCohorts = Static<typeof AdminCohorts>

export const AdminGapBucket = Type.Union([
  Type.Literal('1'),
  Type.Literal('2'),
  Type.Literal('3-6'),
  Type.Literal('7-13'),
  Type.Literal('14-29'),
  Type.Literal('30+'),
])
export type AdminGapBucket = Static<typeof AdminGapBucket>

export const AdminWeekDaysBuckets = Type.Object({
  '1': Count,
  '2-3': Count,
  '4-5': Count,
  '6-7': Count,
})
export type AdminWeekDaysBuckets = Static<typeof AdminWeekDaysBuckets>

export const AdminWeekCheckIns = Type.Object({
  weekStart: Day,
  isoWeek: Type.String(),
  partial: Type.Boolean(),
  checkIns: Count,
  people: Count,
  perPerson: NullablePct,
  written: Count,
  total: Count,
  daysBuckets: AdminWeekDaysBuckets,
})
export type AdminWeekCheckIns = Static<typeof AdminWeekCheckIns>

export const AdminSuppressibleWeek = Type.Object({
  weekStart: Day,
  isoWeek: Type.String(),
  partial: Type.Boolean(),
  value: AdminSuppressibleCount,
})
export type AdminSuppressibleWeek = Static<typeof AdminSuppressibleWeek>

export const AdminSuppressibleKey = Type.Object({ key: Type.String(), value: AdminSuppressibleCount })
export type AdminSuppressibleKey = Static<typeof AdminSuppressibleKey>

export const AdminEngagement = Type.Object({
  asOf: DateTime,
  range: AdminRange,
  window: AdminDayWindow,
  suppressionMinPeople: Count,
  checkInsPerWeek: Type.Array(AdminWeekCheckIns),
  reflections: Type.Object({
    written: Count,
    empty: Count,
    total: Count,
    writtenPct: NullablePct,
  }),
  gaps: Type.Array(Type.Object({ bucket: AdminGapBucket, count: Count })),
  dreamsPerWeek: Type.Array(AdminSuppressibleWeek),
  essays: Type.Object({ pinned: Count, dismissed: Count, released: Count }),
  questionSets: Type.Array(AdminSuppressibleKey),
  awareness: Type.Object({
    hypothesesOffered: AdminSuppressibleCount,
    claims: Type.Array(AdminSuppressibleKey),
    opportunities: Type.Array(AdminSuppressibleKey),
  }),
  memoryRecordsPerWeek: Type.Array(AdminSuppressibleWeek),
})
export type AdminEngagement = Static<typeof AdminEngagement>

export const AdminFeatures = Type.Object({
  asOf: DateTime,
  accounts: Count,
  astrologyEffective: Count,
  astrologyIncomplete: Count,
  aiReflectionsEnabled: Count,
  resurfacingEnabled: Count,
  dreamJournalEnabled: Count,
  foundingMembers: Count,
  languages: Type.Array(AdminKeyCount),
  reflectionLenses: Type.Array(AdminKeyCount),
  awarenessConsent: Type.Object({
    granted: AdminSuppressibleCount,
    withdrawn: AdminSuppressibleCount,
    never: AdminSuppressibleCount,
  }),
  questionsConsent: Type.Array(AdminSuppressibleKey),
  terms: Type.Object({
    currentVersion: Type.String(),
    acceptedCurrent: Count,
    pending: Count,
    declined: Count,
  }),
})
export type AdminFeatures = Static<typeof AdminFeatures>

const UsdOrNull = Type.Union([Type.Number(), Type.Null()])

export const AdminAiFamily = Type.Union([
  Type.Literal('daily-insight'),
  Type.Literal('memory'),
  Type.Literal('weekly-reflection'),
  Type.Literal('weekly-horoscope'),
  Type.Literal('natal-story'),
  Type.Literal('reply'),
])
export type AdminAiFamily = Static<typeof AdminAiFamily>

export const AdminAiUsageRow = Type.Object({
  day: Day,
  surface: Type.String(),
  family: Type.Union([AdminAiFamily, Type.Null()]),
  provider: Type.String(),
  model: Type.String(),
  calls: Count,
  failures: Count,
  promptTokens: Count,
  completionTokens: Count,
  audioSeconds: Type.Optional(Count),
  spendUsd: UsdOrNull,
})
export type AdminAiUsageRow = Static<typeof AdminAiUsageRow>

export const AdminAiModelUsage = Type.Object({
  provider: Type.String(),
  model: Type.String(),
  calls: Count,
  failures: Count,
  promptTokens: Count,
  completionTokens: Count,
  audioSeconds: Type.Optional(Count),
  spendUsd: UsdOrNull,
})
export type AdminAiModelUsage = Static<typeof AdminAiModelUsage>

export const AdminAiUsage = Type.Object({
  asOf: DateTime,
  range: AdminRange,
  window: AdminDayWindow,
  pricesAsOf: Day,
  spendBasis: Type.Literal('list-price-without-cache-discount'),
  prices: Type.Array(
    Type.Object({
      model: Type.String(),
      inputPerMillionUsd: Type.Number(),
      outputPerMillionUsd: Type.Number(),
      audioPerMinuteUsd: Type.Optional(Type.Number()),
    }),
  ),
  days: Type.Array(AdminAiUsageRow),
  byModel: Type.Array(AdminAiModelUsage),
  totals: Type.Object({
    calls: Count,
    failures: Count,
    promptTokens: Count,
    completionTokens: Count,
    audioSeconds: Type.Optional(Count),
    spendUsd: UsdOrNull,
    unpricedModels: Type.Array(Type.String()),
  }),
  fallback: Type.Array(
    Type.Object({ day: Day, cadence: Type.String(), canned: Count, total: Count }),
  ),
  projection: Type.Object({
    users: Count,
    windowDays: Count,
    spendUsd: UsdOrNull,
    checkInMau: Count,
    perUserUsd: UsdOrNull,
    projectedUsd: UsdOrNull,
    smallSample: Type.Boolean(),
    usageHistoryStartsOn: Type.Union([Day, Type.Null()]),
  }),
})
export type AdminAiUsage = Static<typeof AdminAiUsage>

export const AdminClientRow = Type.Object({
  platform: Type.String(),
  appVersion: Type.Union([Type.String(), Type.Null()]),
  users: AdminStat,
  firstSeenAt: Type.Union([DateTime, Type.Null()]),
  lastSeenAt: Type.Union([DateTime, Type.Null()]),
})
export type AdminClientRow = Static<typeof AdminClientRow>

export const AdminClients = Type.Object({
  asOf: DateTime,
  windowDays: Count,
  serverActive: Count,
  rows: Type.Array(AdminClientRow),
  oldestActive: Type.Array(AdminVersionUsers),
})
export type AdminClients = Static<typeof AdminClients>

const FlagValue = Type.Union([Type.Boolean(), Type.String(), Type.Null()])

export const AdminFlag = Type.Object({
  key: Type.String(),
  env: Type.String(),
  type: Type.Union([Type.Literal('boolean'), Type.Literal('string')]),
  default: FlagValue,
  effective: FlagValue,
  source: Type.Union([
    Type.Literal('env'),
    Type.Literal('default'),
    Type.Literal('derived'),
    Type.Literal('constant'),
  ]),
  sourceNote: Type.Optional(Type.String()),
  class: Type.Union([Type.Literal('editable'), Type.Literal('guarded'), Type.Literal('locked')]),
  meaning: Type.String(),
  lockedReason: Type.Union([Type.String(), Type.Null()]),
})
export type AdminFlag = Static<typeof AdminFlag>

export const AdminFlags = Type.Object({ asOf: DateTime, flags: Type.Array(AdminFlag) })
export type AdminFlags = Static<typeof AdminFlags>
