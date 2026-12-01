import { Type, type Static } from '@sinclair/typebox'
import { Models } from '@tides/models'

export const MoodEntry = Models.MoodEntry
export type MoodEntry = Models.MoodEntry

export const CreateMoodEntryInput = Models.CreateMoodEntryInput
export type CreateMoodEntryInput = Models.CreateMoodEntryInput

export const UpdateMoodEntryInput = Models.UpdateMoodEntryInput
export type UpdateMoodEntryInput = Models.UpdateMoodEntryInput

export const AffectFieldEntry = Models.AffectFieldEntry
export type AffectFieldEntry = Models.AffectFieldEntry

export const AffectField = Models.AffectField
export type AffectField = Models.AffectField

export const UpdateMoodEntryParams = Type.Object({
  id: Type.String(),
})
export type UpdateMoodEntryParams = Static<typeof UpdateMoodEntryParams>

export const WithCaptureHourQuery = Type.Object({
  withCaptureHour: Type.Optional(Type.Boolean()),
})
export type WithCaptureHourQuery = Static<typeof WithCaptureHourQuery>

export const GetMoodEntriesQuery = Type.Object({
  withCaptureHour: Type.Optional(Type.Boolean()),
  withDiaryCards: Type.Optional(Type.Boolean()),
  locale: Type.Optional(Type.String({ maxLength: 20 })),
  limit: Type.Optional(Type.Integer({ minimum: 1, maximum: 200 })),
  cursor: Type.Optional(Type.String()),
})
export type GetMoodEntriesQuery = Static<typeof GetMoodEntriesQuery>

export const DayRangeQuery = Type.Object({
  withCaptureHour: Type.Optional(Type.Boolean()),
  from: Type.Optional(Type.String({ format: 'date-time' })),
  to: Type.Optional(Type.String({ format: 'date-time' })),
})
export type DayRangeQuery = Static<typeof DayRangeQuery>

export const AnniversaryWindowsQuery = Type.Object({
  weekFrom: Type.Optional(Type.String({ format: 'date-time' })),
  weekTo: Type.Optional(Type.String({ format: 'date-time' })),
  monthFrom: Type.Optional(Type.String({ format: 'date-time' })),
  monthTo: Type.Optional(Type.String({ format: 'date-time' })),
  yearFrom: Type.Optional(Type.String({ format: 'date-time' })),
  yearTo: Type.Optional(Type.String({ format: 'date-time' })),
  weekDay: Type.Optional(Type.String({ pattern: '^\\d{4}-\\d{2}-\\d{2}$' })),
  monthDay: Type.Optional(Type.String({ pattern: '^\\d{4}-\\d{2}-\\d{2}$' })),
  yearDay: Type.Optional(Type.String({ pattern: '^\\d{4}-\\d{2}-\\d{2}$' })),
})
export type AnniversaryWindowsQuery = Static<typeof AnniversaryWindowsQuery>
