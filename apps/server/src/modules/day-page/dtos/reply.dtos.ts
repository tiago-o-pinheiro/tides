import { Models } from '@tides/models'
import { PostReplyInput, ReplyEntryParams } from '../schemas/reply.schema'

export const PostReplyDto = {
  tags: ['Day Page'],
  description:
    "Answer a reading with one turn of her own words (at most two per entry). Her words are screened and stored before anything else; the response to them is written inline, and a canned line stands in when none arrives. A known clientTurnId returns the current state without a new call. 404 when the entry is not hers; 409 REPLY_CLOSED when replies are off, AI reflections are off, the entry has no words, is safety-flagged, an earlier turn was flagged or two turns exist; 409 with the current state when two turns race.",
  params: ReplyEntryParams,
  body: PostReplyInput,
  response: { 200: Models.DayExtras },
} as const
