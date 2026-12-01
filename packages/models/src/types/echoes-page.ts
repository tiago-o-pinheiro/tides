import { Type, type Static } from '@sinclair/typebox'

const NullableString = Type.Union([Type.String(), Type.Null()])

export const LabelSummary = Type.Object({
  labelId: Type.String(),
  kind: Type.String(),
  key: Type.String(),
  display: NullableString,
})
export type LabelSummary = Static<typeof LabelSummary>

export const EchoSource = Type.Object({
  kind: Type.Union([Type.Literal('day'), Type.Literal('dream')]),
  id: Type.String(),
  localDayKey: NullableString,
})
export type EchoSource = Static<typeof EchoSource>

export const EchoesOverview = Type.Object({
  themes: Type.Array(Type.Object({
    label: LabelSummary,
    span: Type.String(),
    capturedAt: Type.String({ format: 'date-time' }),
    source: EchoSource,
  }), { maxItems: 6 }),
  people: Type.Array(LabelSummary, { maxItems: 8 }),
  places: Type.Array(LabelSummary, { maxItems: 8 }),
  firstDayKey: NullableString,
})
export type EchoesOverview = Static<typeof EchoesOverview>

export const OpenThread = Type.Object({
  sourceEntryId: Type.String(),
  label: Type.String(),
  state: Type.Union([Type.Literal('open'), Type.Literal('kept')]),
  threadId: NullableString,
  capturedAt: Type.String({ format: 'date-time' }),
})
export type OpenThread = Static<typeof OpenThread>

export const OpenThreads = Type.Object({
  items: Type.Array(OpenThread, { maxItems: 2 }),
  nextCursor: Type.Null(),
})
export type OpenThreads = Static<typeof OpenThreads>
