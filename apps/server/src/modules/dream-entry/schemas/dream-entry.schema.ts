import { Type, type Static } from '@sinclair/typebox'
import { Models } from '@tides/models'

export const DreamEntry = Models.DreamEntry
export type DreamEntry = Models.DreamEntry

export const CreateDreamEntryInput = Models.CreateDreamEntryInput
export type CreateDreamEntryInput = Models.CreateDreamEntryInput

export const UpdateDreamEntryInput = Models.UpdateDreamEntryInput
export type UpdateDreamEntryInput = Models.UpdateDreamEntryInput

export const GetDreamEntriesQuery = Models.GetDreamEntriesQuery
export type GetDreamEntriesQuery = Models.GetDreamEntriesQuery

export const DreamEntryParams = Type.Object({
  id: Type.String(),
})
export type DreamEntryParams = Static<typeof DreamEntryParams>
