import { Type, type Static } from '@sinclair/typebox'
import { Models } from '@tides/models'

export const LABEL_PAGE_LIMIT_DEFAULT = 20
export const LABEL_PAGE_LIMIT_MAX = 30

export const SetLabelRemovedInput = Models.SetLabelRemovedInput
export type SetLabelRemovedInput = Models.SetLabelRemovedInput

export const DayEntryParams = Type.Object({ id: Type.String() })
export type DayEntryParams = Static<typeof DayEntryParams>

export const EntryLabelParams = Type.Object({ id: Type.String(), labelId: Type.String() })
export type EntryLabelParams = Static<typeof EntryLabelParams>

export const LabelParams = Type.Object({ labelId: Type.String() })
export type LabelParams = Static<typeof LabelParams>

export const LabelPageQuery = Type.Object({
  cursor: Type.Optional(Type.String({ maxLength: 200 })),
  limit: Type.Optional(Type.Integer({ minimum: 1, maximum: LABEL_PAGE_LIMIT_MAX })),
})
export type LabelPageQuery = Static<typeof LabelPageQuery>
