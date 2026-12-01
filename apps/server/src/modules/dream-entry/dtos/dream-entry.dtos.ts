import { Models } from '@tides/models'
import { Type } from '@sinclair/typebox'
import { DayRangeQuery } from '../../mood-entry/schemas/mood-entry.schema'
import {
  CreateDreamEntryInput,
  DreamEntry,
  DreamEntryParams,
  GetDreamEntriesQuery,
  UpdateDreamEntryInput,
} from '../schemas/dream-entry.schema'

export const GetDreamEntriesDto = {
  tags: ['Dream Entry'],
  description:
    "List the authenticated user's dreams, newest day first. `from` and `to` are inclusive local day keys (`YYYY-MM-DD`); either may be omitted.",
  querystring: GetDreamEntriesQuery,
  response: { 200: Type.Array(DreamEntry) },
} as const

export const CreateDreamEntryDto = {
  tags: ['Dream Entry'],
  description:
    "Keep one dream for the client's local day. The day is derived from the `from`/`to` window exactly as for mood entries; a second dream on the same day is refused.",
  querystring: DayRangeQuery,
  body: CreateDreamEntryInput,
  response: { 201: DreamEntry },
} as const

export const UpdateDreamEntryDto = {
  tags: ['Dream Entry'],
  description:
    "Adjust today's dream. Only a dream captured within the client's local-day window may be edited.",
  params: DreamEntryParams,
  querystring: DayRangeQuery,
  body: UpdateDreamEntryInput,
  response: { 200: DreamEntry },
} as const

export const GetDreamPageDto = {
  tags: ['Dream Entry'],
  params: DreamEntryParams,
  querystring: Type.Object({ locale: Type.Optional(Type.String({ maxLength: 20 })) }),
  response: { 200: Models.DreamPage },
} as const
export const SetDreamLabelRemovedDto = {
  tags: ['Dream Entry'],
  params: Type.Object({ id: Type.String(), labelId: Type.String() }),
  body: Models.SetLabelRemovedInput,
  response: { 200: Type.Array(Models.EntryLabel) },
} as const
