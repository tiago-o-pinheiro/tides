import { Type, type Static } from '@sinclair/typebox'

export const AdminAuthInput = Type.Object({
  idToken: Type.String({ minLength: 1 }),
})
export type AdminAuthInput = Static<typeof AdminAuthInput>

export const AdminAuthResult = Type.Object({
  token: Type.String(),
})
export type AdminAuthResult = Static<typeof AdminAuthResult>

export const AdminLanguageCount = Type.Object({
  language: Type.String(),
  count: Type.Integer(),
})
export type AdminLanguageCount = Static<typeof AdminLanguageCount>

export const AdminOverview = Type.Object({
  totalUsers: Type.Integer(),
  onboardedCount: Type.Integer(),
  onboardedPct: Type.Number(),
  withBirthDataCount: Type.Integer(),
  withBirthDataPct: Type.Number(),
  totalEntries: Type.Integer(),
  entriesLast7d: Type.Integer(),
  entriesLast30d: Type.Integer(),
  dau: Type.Integer(),
  wau: Type.Integer(),
  mau: Type.Integer(),
  stickiness: Type.Number(),
  avgEntriesPerUser: Type.Number(),
  languageSplit: Type.Array(AdminLanguageCount),
  signupsLast7d: Type.Integer(),
  signupsLast30d: Type.Integer(),
  activatedCount: Type.Integer(),
  activatedPct: Type.Number(),
  writersLast7d: Type.Integer(),
  writersLast30d: Type.Integer(),
  repeatWritersLast30d: Type.Integer(),
  foundingMemberCount: Type.Integer(),
  astrologyEnabledCount: Type.Integer(),
  aiReflectionsEnabledCount: Type.Integer(),
  resurfacingEnabledCount: Type.Integer(),
  paywallEnabled: Type.Boolean(),
  freeWhileSmall: Type.Boolean(),
})
export type AdminOverview = Static<typeof AdminOverview>

export const AdminRetentionCohort = Type.Object({
  cohortWeek: Type.String(),
  size: Type.Integer(),
  day2Pct: Type.Number(),
  day7Pct: Type.Number(),
  day30Pct: Type.Number(),
  day2Retained: Type.Integer(),
  day2Eligible: Type.Integer(),
  day7Retained: Type.Integer(),
  day7Eligible: Type.Integer(),
  day30Retained: Type.Integer(),
  day30Eligible: Type.Integer(),
})
export type AdminRetentionCohort = Static<typeof AdminRetentionCohort>

export const AdminRetention = Type.Object({
  cohorts: Type.Array(AdminRetentionCohort),
  overallDay2Pct: Type.Number(),
  overallDay7Pct: Type.Number(),
  overallDay30Pct: Type.Number(),
  overallDay2Retained: Type.Integer(),
  overallDay2Eligible: Type.Integer(),
  overallDay7Retained: Type.Integer(),
  overallDay7Eligible: Type.Integer(),
  overallDay30Retained: Type.Integer(),
  overallDay30Eligible: Type.Integer(),
})
export type AdminRetention = Static<typeof AdminRetention>

export const AdminIntensityBucket = Type.Object({
  intensity: Type.Integer(),
  count: Type.Integer(),
})
export type AdminIntensityBucket = Static<typeof AdminIntensityBucket>

export const AdminDescriptorCount = Type.Object({
  descriptor: Type.String(),
  count: Type.Integer(),
})
export type AdminDescriptorCount = Static<typeof AdminDescriptorCount>

export const AdminTrendPoint = Type.Object({
  date: Type.String(),
  avgIntensity: Type.Number(),
  count: Type.Integer(),
})
export type AdminTrendPoint = Static<typeof AdminTrendPoint>

export const AdminMood = Type.Object({
  avgIntensity: Type.Number(),
  histogram: Type.Array(AdminIntensityBucket),
  topDescriptors: Type.Array(AdminDescriptorCount),
  trend14d: Type.Array(AdminTrendPoint),
})
export type AdminMood = Static<typeof AdminMood>

export const AdminSignCount = Type.Object({
  sign: Type.String(),
  count: Type.Integer(),
})
export type AdminSignCount = Static<typeof AdminSignCount>

export const AdminZodiac = Type.Object({
  signDistribution: Type.Array(AdminSignCount),
  unknownCount: Type.Integer(),
  tierFullCount: Type.Integer(),
  tierHalfCount: Type.Integer(),
  withBirthTimeCount: Type.Integer(),
  withBirthTimePct: Type.Number(),
})
export type AdminZodiac = Static<typeof AdminZodiac>

export const AdminActivityPoint = Type.Object({
  date: Type.String(),
  count: Type.Integer(),
})
export type AdminActivityPoint = Static<typeof AdminActivityPoint>

export const AdminActivity = Type.Object({
  signups: Type.Array(AdminActivityPoint),
  entries: Type.Array(AdminActivityPoint),
})
export type AdminActivity = Static<typeof AdminActivity>

export const AdminUsersQuery = Type.Object({
  limit: Type.Optional(Type.Integer({ minimum: 1, maximum: 500 })),
  offset: Type.Optional(Type.Integer({ minimum: 0 })),
  search: Type.Optional(Type.String({ maxLength: 200 })),
  filter: Type.Optional(
    Type.Union([
      Type.Literal('all'),
      Type.Literal('onboarded'),
      Type.Literal('never'),
      Type.Literal('quiet'),
      Type.Literal('no-check-in'),
      Type.Literal('active'),
    ]),
  ),
  sort: Type.Optional(
    Type.Union([
      Type.Literal('lastActive'),
      Type.Literal('createdAt'),
      Type.Literal('email'),
      Type.Literal('entries'),
      Type.Literal('lastSignedIn'),
      Type.Literal('lastCheckIn'),
      Type.Literal('entriesLast30d'),
      Type.Literal('language'),
      Type.Literal('build'),
    ]),
  ),
  direction: Type.Optional(Type.Union([Type.Literal('asc'), Type.Literal('desc')])),
})
export type AdminUsersQuery = Static<typeof AdminUsersQuery>

export const AdminUserRow = Type.Object({
  id: Type.String(),
  email: Type.String(),
  createdAt: Type.String({ format: 'date-time' }),
  onboardedAt: Type.Union([Type.String({ format: 'date-time' }), Type.Null()]),
  lastActiveAt: Type.Union([Type.String({ format: 'date-time' }), Type.Null()]),
  lastSignedInAt: Type.Union([Type.String({ format: 'date-time' }), Type.Null()]),
  lastCheckInAt: Type.Union([Type.String({ format: 'date-time' }), Type.Null()]),
  entriesLast30d: Type.Integer(),
  entryCount: Type.Integer(),
  sunSign: Type.Union([Type.String(), Type.Null()]),
  language: Type.String(),
  build: Type.Union([Type.String(), Type.Null()]),
})
export type AdminUserRow = Static<typeof AdminUserRow>

export const AdminUsers = Type.Object({
  rows: Type.Array(AdminUserRow),
  total: Type.Integer(),
  limit: Type.Integer(),
  offset: Type.Integer(),
})
export type AdminUsers = Static<typeof AdminUsers>
