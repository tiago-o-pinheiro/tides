import { Type, type Static } from '@sinclair/typebox'
import { DreamEntry } from './dream-entry'
import { EntryLabel, LabelPageRow } from './day-page'
import { DiaryDayLink } from './diary'
import { LabelSummary } from './echoes-page'

export const DreamPage = Type.Object({
  dream: DreamEntry,
  labels: Type.Array(EntryLabel),
  support: Type.Boolean(),
  extractionState: Type.String(),
  before: Type.Union([DiaryDayLink, Type.Null()]),
  after: Type.Union([DiaryDayLink, Type.Null()]),
})
export type DreamPage = Static<typeof DreamPage>

export const LabelSourceRow = Type.Union([
  Type.Object({ kind: Type.Literal('day'), ...LabelPageRow.properties }),
  Type.Object({
    kind: Type.Literal('dream'),
    dreamEntryId: Type.String(),
    capturedAt: Type.String({ format: 'date-time' }),
    localDayKey: Type.String(),
    moodSlot: Type.Integer(),
    descriptor: Type.String(),
    span: Type.String(),
  }),
])
export type LabelSourceRow = Static<typeof LabelSourceRow>
export const LabelSources = Type.Object({
  label: LabelSummary,
  rows: Type.Array(LabelSourceRow, { maxItems: 30 }),
  nextCursor: Type.Union([Type.String(), Type.Null()]),
})
export type LabelSources = Static<typeof LabelSources>
