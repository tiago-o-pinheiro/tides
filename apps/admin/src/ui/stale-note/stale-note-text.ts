import { formatClock } from '../../core/format'

export const staleNoteText = (syncedAt: string | null, now: Date): string =>
  syncedAt === null
    ? 'The last refresh failed.'
    : `Showing data from ${formatClock(syncedAt, now)}. The last refresh failed.`
