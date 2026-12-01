import { Models } from '@tides/models'
import {
  AdminActivity,
  AdminAuthInput,
  AdminAuthResult,
  AdminMood,
  AdminOverview,
  AdminRetention,
  AdminUsers,
  AdminZodiac,
} from '../schemas/admin.schema'

export const AdminAuthDto = {
  tags: ['Admin'],
  description:
    'Exchange a verified Google ID token for a short-lived admin token. The email must be on the ADMIN_EMAILS allowlist. Does not create or touch a User row.',
  body: AdminAuthInput,
  response: { 200: AdminAuthResult },
} as const

export const AdminOverviewDto = {
  tags: ['Admin'],
  description: 'Headline counts: users, onboarding, entries, DAU/WAU/MAU, language split.',
  response: { 200: AdminOverview },
} as const

export const AdminRetentionDto = {
  tags: ['Admin'],
  description:
    'Exact-day check-in retention at D2/D7/D30 (completed date windows only) by signup-week cohort, plus overall retention.',
  response: { 200: AdminRetention },
} as const

export const AdminMoodDto = {
  tags: ['Admin'],
  description: 'Mood aggregates: avg intensity, histogram, top descriptors, 14-day trend.',
  response: { 200: AdminMood },
} as const

export const AdminZodiacDto = {
  tags: ['Admin'],
  description: 'Sun-sign distribution, chart-tier split, and birth-time coverage.',
  response: { 200: AdminZodiac },
} as const

export const AdminActivityDto = {
  tags: ['Admin'],
  description: 'Last-90-day time series: signups per day and entries per day.',
  response: { 200: AdminActivity },
} as const

export const AdminUsersDto = {
  tags: ['Admin'],
  description:
    'Per-user activity table (no reflection text, no birth data — derived sun sign only).',
  querystring: Models.AdminUsersQuery,
  response: { 200: AdminUsers },
} as const

export const AdminExplorationDto = {
  tags: ['Admin'],
  description:
    'Aggregate mood and current effective sun-sign exploration over equal completed UTC-day windows. Latest check-in per person by default; small mood-by-sign rows are suppressed.',
  querystring: Models.AdminExplorationQuery,
  response: { 200: Models.AdminExploration },
} as const

export const AdminPulseDto = {
  tags: ['Admin'],
  description:
    'Overview: reactivation trigger, server-active and check-in-active DAU/WAU/MAU, stickiness, the last seven days against the seven before, attention items and the MetricDay series.',
  response: { 200: Models.AdminPulse },
} as const

export const AdminGrowthDto = {
  tags: ['Admin'],
  description:
    'Signups over the range, their sign-in method and language, and the nested activation path of that signup cohort.',
  querystring: Models.AdminRangeQuery,
  response: { 200: Models.AdminGrowth },
} as const

export const AdminCohortsDto = {
  tags: ['Admin'],
  description:
    'Weekly signup cohorts (ISO week of createdAt) with the people who checked in during each fully elapsed week since signup.',
  querystring: Models.AdminCohortsQuery,
  response: { 200: Models.AdminCohorts },
} as const

export const AdminEngagementDto = {
  tags: ['Admin'],
  description:
    'Check-ins per person per week, written versus empty reflections, gaps between check-in days, and the sensitive feature totals with every cell under five distinct people suppressed.',
  querystring: Models.AdminRangeQuery,
  response: { 200: Models.AdminEngagement },
} as const

export const AdminFeaturesDto = {
  tags: ['Admin'],
  description:
    'Current adoption across the whole population: effective astrology, the per-person settings, consent standings, terms acceptance and founding members.',
  response: { 200: Models.AdminFeatures },
} as const

export const AdminClientsDto = {
  tags: ['Admin'],
  description:
    'People seen per platform and app version in the last thirty days, newest first, with the server-active people no build has reported a version for as the unknown row.',
  response: { 200: Models.AdminClients },
} as const

export const AdminAiUsageDto = {
  tags: ['Admin'],
  description:
    'AI calls, failures and tokens per day by surface and model; estimated spend at the dated list prices (null for an unpriced model) — an estimate that slightly overstates when prompts are served from the cache, since cached input is not priced separately; the canned-fallback counts; and the projection at a thousand people.',
  querystring: Models.AdminRangeQuery,
  response: { 200: Models.AdminAiUsage },
} as const

export const AdminFlagsDto = {
  tags: ['Admin'],
  description:
    'Every non-secret server flag with its default, the value the server actually uses, where that value came from and whether it is editable, guarded or locked. Read-only.',
  response: { 200: Models.AdminFlags },
} as const
