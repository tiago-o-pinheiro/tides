import { Type, type Static } from '@sinclair/typebox'
import { EntryLabel } from './day-page'

export const DREAM_TEXT_MAX_LENGTH = 5000

const DreamMoodSlot = Type.Integer({ minimum: 0, maximum: 4 })
const DreamDescriptor = Type.String({ minLength: 1, maxLength: 60 })
const DreamText = Type.String({ minLength: 1, maxLength: DREAM_TEXT_MAX_LENGTH })

export const DreamEntry = Type.Object({
  id: Type.String(),
  userId: Type.String(),
  localDayKey: Type.String({ format: 'date' }),
  capturedAt: Type.String({ format: 'date-time' }),
  moodSlot: DreamMoodSlot,
  descriptor: Type.String({ maxLength: 60 }),
  text: Type.String({ maxLength: DREAM_TEXT_MAX_LENGTH }),
  createdAt: Type.String({ format: 'date-time' }),
  labels: Type.Optional(Type.Array(EntryLabel)),
  support: Type.Optional(Type.Boolean()),
  updatedAt: Type.String({ format: 'date-time' }),
})
export type DreamEntry = Static<typeof DreamEntry>

export const CreateDreamEntryInput = Type.Object({
  moodSlot: DreamMoodSlot,
  descriptor: DreamDescriptor,
  text: DreamText,
  capturedAt: Type.String({ format: 'date-time' }),
})
export type CreateDreamEntryInput = Static<typeof CreateDreamEntryInput>

export const UpdateDreamEntryInput = Type.Object({
  moodSlot: Type.Optional(DreamMoodSlot),
  descriptor: Type.Optional(DreamDescriptor),
  text: Type.Optional(DreamText),
})
export type UpdateDreamEntryInput = Static<typeof UpdateDreamEntryInput>

export const GetDreamEntriesQuery = Type.Object({
  withLabels: Type.Optional(Type.Boolean()),
  limit: Type.Optional(Type.Integer({ minimum: 1, maximum: 30 })),
  cursor: Type.Optional(Type.String({ maxLength: 2048 })),
  from: Type.Optional(Type.String({ format: 'date' })),
  to: Type.Optional(Type.String({ format: 'date' })),
})
export type GetDreamEntriesQuery = Static<typeof GetDreamEntriesQuery>
