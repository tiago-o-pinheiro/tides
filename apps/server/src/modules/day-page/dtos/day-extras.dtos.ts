import { Models } from '@tides/models'
import { Type } from '@sinclair/typebox'
import {
  DayEntryParams,
  EntryLabelParams,
  LabelPageQuery,
  LabelParams,
  SetLabelRemovedInput,
} from '../schemas/day-extras.schema'

export const GetDayExtrasDto = {
  tags: ['Day Page'],
  description:
    "The extras around one entry's day: its live labels (flat, not removed, not stale, none on a safety-flagged entry), the thread it offered, the reply turns and whether another reply is open. Unanswered turns past the grace window are given their canned line first. 404 when the entry is not hers.",
  params: DayEntryParams,
  response: { 200: Models.DayExtras },
} as const

export const SetEntryLabelRemovedDto = {
  tags: ['Day Page'],
  description:
    "«No va de esto» (removed true) or «Deshacer» (removed false) for one label on one entry. A theme also leaves or rejoins that entry's memory themes in the same transaction. Idempotent; returns the entry's live labels. 404 when the entry is not hers or the label is not on it.",
  params: EntryLabelParams,
  body: SetLabelRemovedInput,
  response: { 200: Type.Array(Models.EntryLabel) },
} as const

export const GetLabelPageDto = {
  tags: ['Day Page'],
  description:
    "The days one label appears in, newest first, paged by an opaque cursor over (capturedAt, id). Only live mentions on entries that are not safety-flagged. 404 when the label is not hers; 400 for a malformed cursor.",
  params: LabelParams,
  querystring: LabelPageQuery,
  response: { 200: Models.LabelPage },
} as const
