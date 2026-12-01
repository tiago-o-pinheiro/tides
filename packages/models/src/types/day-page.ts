import { Type, type Static } from '@sinclair/typebox'

export const REPLY_TEXT_MAX_LENGTH = 1000
export const REPLY_TURNS_MAX = 2
export const KEPT_THREAD_FADE_DAYS = 14

const NullableString = Type.Union([Type.String(), Type.Null()])

export const EntryLabel = Type.Object({
  labelId: Type.String(),
  kind: Type.String(),
  key: Type.String(),
  display: NullableString,
  span: Type.String(),
})
export type EntryLabel = Static<typeof EntryLabel>

export const ThreadOffer = Type.Object({
  label: Type.String(),
  state: Type.String(),
  threadId: NullableString,
})
export type ThreadOffer = Static<typeof ThreadOffer>

export const ReplyTurn = Type.Object({
  id: Type.String(),
  turn: Type.Integer({ minimum: 1 }),
  text: Type.String(),
  answer: NullableString,
  answerSource: NullableString,
  support: Type.Boolean(),
  createdAt: Type.String({ format: 'date-time' }),
})
export type ReplyTurn = Static<typeof ReplyTurn>

export const DayExtras = Type.Object({
  labels: Type.Array(EntryLabel),
  thread: Type.Union([ThreadOffer, Type.Null()]),
  replies: Type.Array(ReplyTurn),
  canReply: Type.Boolean(),
  support: Type.Boolean(),
})
export type DayExtras = Static<typeof DayExtras>

export const PostReplyInput = Type.Object({
  text: Type.String({ minLength: 1, maxLength: REPLY_TEXT_MAX_LENGTH }),
  clientTurnId: Type.String({ minLength: 8, maxLength: 64 }),
})
export type PostReplyInput = Static<typeof PostReplyInput>

export const SetLabelRemovedInput = Type.Object({ removed: Type.Boolean() })
export type SetLabelRemovedInput = Static<typeof SetLabelRemovedInput>

export const SetThreadChoiceInput = Type.Object({ choice: Type.String() })
export type SetThreadChoiceInput = Static<typeof SetThreadChoiceInput>

export const KeptThread = Type.Object({
  id: Type.String(),
  label: Type.String(),
  sourceEntryId: Type.String(),
  chosenAt: Type.String({ format: 'date-time' }),
})
export type KeptThread = Static<typeof KeptThread>

export const LabelPageRow = Type.Object({
  moodEntryId: Type.String(),
  capturedAt: Type.String({ format: 'date-time' }),
  localDayKey: NullableString,
  moodSlot: Type.Union([Type.Integer(), Type.Null()]),
  descriptor: Type.String(),
  intensity: Type.Integer(),
  span: Type.String(),
})
export type LabelPageRow = Static<typeof LabelPageRow>

export const LabelPage = Type.Object({
  label: Type.Object({
    labelId: Type.String(),
    kind: Type.String(),
    key: Type.String(),
    display: NullableString,
  }),
  rows: Type.Array(LabelPageRow),
  nextCursor: NullableString,
})
export type LabelPage = Static<typeof LabelPage>
