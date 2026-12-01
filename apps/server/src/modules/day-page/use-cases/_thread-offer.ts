import type { ThreadChoice } from '@prisma/client'
import type { Models } from '@tides/models'

const stateOf = (row: ThreadChoice): string => {
  if (row.resumedAt !== null) return 'resumed'
  if (row.droppedAt !== null || row.declinedAt !== null) return 'declined'
  if (row.chosenAt !== null) return row.activeFor !== null ? 'kept' : 'declined'
  return 'open'
}

export const toThreadOffer = (row: ThreadChoice): Models.ThreadOffer => ({
  label: row.label,
  state: stateOf(row),
  threadId: row.chosenAt !== null ? row.id : null,
})
