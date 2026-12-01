import { Type, type Static } from '@sinclair/typebox'

// `feeling` is deliberately absent from the wire (callback-card-copy.md §2 —
// never rendered; absent, not merely unused). `ageBucket` is Type.String(),
// not a union — never-narrow, mirroring reflectionLens: a fifth bucket must
// never require re-typing what a shipped client already reads.
export const MemoryThreadCard = Type.Object({
  threadKey: Type.String(),
  label: Type.String(),
  ageInDays: Type.Integer(),
  ageBucket: Type.String(),
  sourceEntryId: Type.String(),
  occurrenceEntryIds: Type.Array(Type.String()),
})
export type MemoryThreadCard = Static<typeof MemoryThreadCard>
