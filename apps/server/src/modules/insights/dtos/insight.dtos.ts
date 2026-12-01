import { Type } from '@sinclair/typebox'
import { Models } from '@tides/models'
import {
  ActiveInsightsPage,
  GetActiveInsightsQuery,
  GetCurrentInsightQuery,
  GetInsightByMoodEntryQuery,
  GlimpseQuery,
  InsightItem,
  InsightLocaleQuery,
  PostHoroscopeQuery,
  RecordGlimpseInput,
  RegenerateInsightInput,
  WeeklyHoroscopeDigestInput,
} from '../schemas/insight.schema'

export const GetInsightByMoodEntryDto = {
  tags: ['Insights'],
  description:
    'Return the daily insight associated with a specific mood entry, or null if not yet written.',
  querystring: GetInsightByMoodEntryQuery,
  response: { 200: Type.Union([InsightItem, Type.Null()]) },
} as const

export const GetCurrentInsightDto = {
  tags: ['Insights'],
  description:
    "Return the authenticated user's most recent insight. With ?cadence=weekly, returns the latest weekly reflection; otherwise the latest of any cadence. Null if none.",
  querystring: GetCurrentInsightQuery,
  response: { 200: Type.Union([InsightItem, Type.Null()]) },
} as const

export const GetActiveInsightsDto = {
  tags: ['Insights'],
  description:
    "Compute and return the authenticated user's currently active insights from the natal chart + sky. Accepts an optional clientTimeZone (IANA), used only as a fallback below a saved lat/lng when resolving the civil day. Returns a bare InsightItem[] unless withRoomSky=true, which asks instead for { items, roomSky, moonRecurrence } — the same insights plus the one globally cached summary of the sky most of Tides is under (null whenever a floor is unmet) and the moon-recurrence card for the station occurring now (null on every other day). moonRecurrence rides its own slot rather than items because a shipped client renders every member of items as an eco card. The bare array is the shape every shipped client reads and is never reshaped underneath it.",
  querystring: GetActiveInsightsQuery,
  response: { 200: Type.Union([Type.Array(InsightItem), ActiveInsightsPage]) },
} as const

export const RegenerateInsightDto = {
  tags: ['Insights'],
  description:
    'DEV ONLY. Re-trigger the AI insight dispatcher for an existing mood entry. Production servers do not register this route.',
  body: RegenerateInsightInput,
  response: { 204: Type.Null() },
} as const

export const GetNatalStoryDto = {
  tags: ['Insights'],
  description:
    "Premium only. Return the authenticated user's one-time AI natal story, generating it on first fetch if birth data is present and it does not yet exist. Idempotent: never regenerates once written. Null for non-premium users (who read the client's canned natal lines) or when no chart is available.",
  querystring: InsightLocaleQuery,
  response: { 200: Type.Union([InsightItem, Type.Null()]) },
} as const

export const PostHoroscopeDto = {
  tags: ['Insights'],
  description:
    "Premium only. Accept the client-computed weekly horoscope digest, validate it (recomputing server-side if malformed), render it via the AI provider, and persist one horoscope per completed civil week. Returns the horoscope InsightItem, or null for non-premium users. Idempotent per week: a second call in the same week returns the existing row without a second generation.",
  querystring: PostHoroscopeQuery,
  body: WeeklyHoroscopeDigestInput,
  response: { 200: Type.Union([InsightItem, Type.Null()]) },
} as const

export const GetMemoryThreadDto = {
  tags: ['Insights'],
  description:
    "Premium only. Return the authenticated user's single qualifying memory-thread card (an open thread last mentioned 7-60 days ago), or null when none qualifies.",
  response: { 200: Type.Union([Models.MemoryThreadCard, Type.Null()]) },
} as const

export const GetGlimpseDto = {
  tags: ['Insights'],
  description:
    'Evaluate whether the free user may receive a Tides+ glimpse on the given surface, returning the full-tier content transiently when eligible. Gated by TIDES_PLUS_GLIMPSE_ENABLED (default off); the transient content is never persisted into the free cache.',
  querystring: GlimpseQuery,
  response: { 200: Models.GlimpseResult },
} as const

export const RecordGlimpseDto = {
  tags: ['Insights'],
  description:
    'Record that a Tides+ glimpse was actually rendered on the given surface, so the server cadence gate can enforce the per-surface cooldown. Optionally carries the (eventKey, templateId, phase) tuples the user read, which seed the 14-day copy-variant cooldown; old clients omit them and keep the prior behavior.',
  body: RecordGlimpseInput,
  response: { 204: Type.Null() },
} as const
