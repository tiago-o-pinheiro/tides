import { Type, type Static } from '@sinclair/typebox'
import { Models } from '@tides/models'

export const PostReplyInput = Models.PostReplyInput
export type PostReplyInput = Models.PostReplyInput

export const ReplyEntryParams = Type.Object({ id: Type.String() })
export type ReplyEntryParams = Static<typeof ReplyEntryParams>
