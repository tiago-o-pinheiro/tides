import { Models } from '@tides/models'
import { setQueryData } from '@tides/react-kit'
import { apiClient } from '../../../../../core/services/auth'
import { outboxStore, type OutboxItem } from '../../../../../core/services/outbox'
import { getLocalDayRange } from '../../../hooks/use-local-day-range'
import { readTodayEntryCache, writeTodayEntryCache } from '../../../hooks/use-today-entry-cache'

export const isPendingId = (id: string): boolean => id.startsWith('pending:')

export const findQueuedCreate = (
  pendingId: string,
): Extract<OutboxItem, { kind: 'mood-create' }> | undefined =>
  outboxStore
    .all()
    .find(
      (item): item is Extract<OutboxItem, { kind: 'mood-create' }> =>
        item.kind === 'mood-create' && item.clientEntryId === pendingId,
    )

/**
 * A `pending:` entry whose outbox item is gone has already drained: the sync
 * manager reconciled it into a real server row and wrote that row into
 * today's entry cache before dequeuing. The reconciled row is the only safe
 * PATCH target — editing under the stale pending id would find no matching
 * journey row and prepend a duplicate instead of updating in place.
 */
export const resolveReconciledEntry = (userId: string | null): Models.MoodEntry | null => {
  const cachedToday = readTodayEntryCache(getLocalDayRange().from, userId)
  if (!cachedToday || isPendingId(cachedToday.id)) return null
  return cachedToday
}

export const fetchTodayEntry = async (): Promise<Models.MoodEntry | null> => {
  const range = getLocalDayRange()
  try {
    const today = await apiClient.get<Models.MoodEntry | null>('/mood-entries/today', { params: range })
    if (!today) return null
    setQueryData(['mood-entries', 'today', range.from], today)
    writeTodayEntryCache(range.from, today)
    return today
  } catch {
    return null
  }
}
