import { normalizeLocale } from '@tides/translations'
import { EntryReplyRepository } from '../repositories/entry-reply.repository'
import { cannedReplyLine } from './_canned-reply-line'

export const UNANSWERED_TURN_GRACE_MS = 60_000

export const fillUnansweredTurns = async (
  moodEntryId: string,
  now: Date = new Date(),
  repository: EntryReplyRepository = new EntryReplyRepository(),
): Promise<number> => {
  const stale = await repository.listUnansweredBefore(
    moodEntryId,
    new Date(now.getTime() - UNANSWERED_TURN_GRACE_MS),
  )
  await Promise.all(
    stale.map((reply) =>
      repository.setAnswer(reply.id, cannedReplyLine(reply.turn, normalizeLocale(reply.locale), reply.id), 'canned', now),
    ),
  )
  return stale.length
}
