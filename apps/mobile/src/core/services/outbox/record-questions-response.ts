import { type Models } from '@tides/models'
import { authStore } from '../auth'
import { markQuestionsSetKept } from '../questions/questions-offer-record'
import { nextOutboxId, outboxStore } from './outbox-store'
import { syncOutbox } from './sync-manager'

// The queue is the write, not a fallback for one. `patchMeOptimistic` awaits the
// network first and only queues on failure, which cannot be the shape here: the
// press that reaches this function must never wait, never spin and never be told
// it failed (spec §8.4.4). Enqueue, nudge the drain, return.
export const recordQuestionsResponse = (
  payload: Models.RecordQuestionResponseInput,
): void => {
  const userId = authStore.getState().user?.id
  if (!userId) return

  outboxStore.enqueue({
    id: nextOutboxId('outbox'),
    userId,
    kind: 'questions-response',
    payload,
    createdAt: new Date().toISOString(),
  })

  // Quieting the offer is part of keeping the set, not part of the reply to it.
  // The server's `respondedAt` arrives whenever the queue drains, which offline
  // is not this session, and until then You would offer the questionnaire the
  // person has just finished.
  markQuestionsSetKept(userId)

  void syncOutbox()
}

