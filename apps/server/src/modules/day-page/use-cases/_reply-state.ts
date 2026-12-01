import type { EntryReply } from '@prisma/client'
import { Models } from '@tides/models'
import { entryReplyConfig, entryReplyReaches } from '../../../services/day-page/entry-reply-config'

export type ReplyStateEntry = { reflection: string; safetyFlag: boolean }
export type ReplyStateUser = { email: string | null; aiReflectionsEnabled: boolean }
export type ReplyState = Pick<Models.DayExtras, 'replies' | 'canReply' | 'support'>

export const canReply = (entry: ReplyStateEntry, user: ReplyStateUser, replies: readonly EntryReply[]): boolean =>
  entryReplyReaches(entryReplyConfig.mode(), user.email) &&
  user.aiReflectionsEnabled &&
  entry.reflection.trim().length > 0 &&
  !entry.safetyFlag &&
  replies.length < Models.REPLY_TURNS_MAX &&
  !replies.some((reply) => reply.safetyFlag)

export const toReplyTurn = (reply: EntryReply): Models.ReplyTurn => ({
  id: reply.id,
  turn: reply.turn,
  text: reply.text,
  answer: reply.answer,
  answerSource: reply.answerSource,
  support: reply.safetyFlag,
  createdAt: reply.createdAt.toISOString(),
})

export const replyStateOf = (
  entry: ReplyStateEntry,
  user: ReplyStateUser,
  replies: readonly EntryReply[],
): ReplyState => ({
  replies: [...replies].sort((a, b) => a.turn - b.turn).map(toReplyTurn),
  canReply: canReply(entry, user, replies),
  support: replies.some((reply) => reply.safetyFlag),
})
