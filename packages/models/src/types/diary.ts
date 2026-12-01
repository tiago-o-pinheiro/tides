import { Type, type Static } from '@sinclair/typebox'
import { LabelSummary } from './echoes-page'

export const DiaryCard = Type.Object({
  localDayKey: Type.Union([Type.String(), Type.Null()]),
  title: Type.Union([Type.String(), Type.Null()]),
  labels: Type.Array(LabelSummary, { maxItems: 3 }),
})
export type DiaryCard = Static<typeof DiaryCard>

export const DiaryDayLink = Type.Object({
  moodEntryId: Type.String(),
  localDayKey: Type.String({ format: 'date' }),
  capturedAt: Type.String({ format: 'date-time' }),
  moodSlot: Type.Union([Type.Integer(), Type.Null()]),
  descriptor: Type.String(),
  intensity: Type.Integer(),
  title: Type.Union([Type.String(), Type.Null()]),
})
export type DiaryDayLink = Static<typeof DiaryDayLink>
