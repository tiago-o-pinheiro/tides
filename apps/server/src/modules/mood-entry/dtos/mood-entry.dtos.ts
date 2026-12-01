import { Type } from '@sinclair/typebox'
import {
  AffectField,
  AnniversaryWindowsQuery,
  CreateMoodEntryInput,
  DayRangeQuery,
  GetMoodEntriesQuery,
  MoodEntry,
  UpdateMoodEntryInput,
  UpdateMoodEntryParams,
  WithCaptureHourQuery,
} from '../schemas/mood-entry.schema'

export const GetMoodEntriesDto = {
  tags: ['Mood Entry'],
  description: "List the authenticated user's mood entries, newest first.",
  querystring: GetMoodEntriesQuery,
  response: { 200: Type.Array(MoodEntry) },
} as const

export const GetAnniversaryCandidatesDto = {
  tags: ['Mood Entry'],
  description:
    "Return the newest unflagged entry inside each supplied local-day window — the days a week, a month and a year before the client's today. Each window is a pair of UTC instants the client computes from its own local calendar, so the boundary follows the device's zone and its daylight-saving history rather than the server's. An omitted pair simply skips that lookup.",
  querystring: Type.Composite([AnniversaryWindowsQuery, WithCaptureHourQuery]),
  response: { 200: Type.Array(MoodEntry) },
} as const

export const GetAffectFieldDto = {
  tags: ['Mood Entry'],
  description:
    "Return the authenticated user's whole check-in archive in the compact shape the affect map draws, oldest first. Carries neither the descriptor nor the reflection. `moodSlot` is recovered from the descriptor server-side; a null one is a genuinely unplaced entry, not a missing value to filter out. An entry kept with no mood at all (no slot and an empty descriptor) is left out.",
  response: { 200: AffectField },
} as const

export const GetMoodEntryDto = {
  tags: ['Mood Entry'],
  description: "Return a single mood entry owned by the authenticated user, by id.",
  params: UpdateMoodEntryParams,
  querystring: WithCaptureHourQuery,
  response: { 200: MoodEntry },
} as const

export const CreateMoodEntryDto = {
  tags: ['Mood Entry'],
  description: "Record a single mood check-in for the authenticated user.",
  querystring: DayRangeQuery,
  body: CreateMoodEntryInput,
  response: { 201: MoodEntry },
} as const

export const GetTodayMoodEntryDto = {
  tags: ['Mood Entry'],
  description:
    "Return the authenticated user's entry for today, scoped to the client's local-day range, or null if none exists yet.",
  querystring: DayRangeQuery,
  response: { 200: Type.Union([MoodEntry, Type.Null()]) },
} as const

export const UpdateMoodEntryDto = {
  tags: ['Mood Entry'],
  description:
    "Adjust today's mood entry. Only entries captured within the client's local-day window may be edited.",
  params: UpdateMoodEntryParams,
  querystring: DayRangeQuery,
  body: UpdateMoodEntryInput,
  response: { 200: MoodEntry },
} as const
