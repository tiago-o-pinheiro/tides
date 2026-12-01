import { capitalizeFirst, formatClock, joinWithAnd, minutesBetween } from '../format'
import type { SyncEntry } from './sync-store'
import { oldestSyncTime } from './sync-time'

type SyncEntryState = Pick<SyncEntry, 'label' | 'syncedAt' | 'status' | 'unreachable'>

export type SyncSummary =
  | { kind: 'idle' }
  | { kind: 'syncing'; oldest: string | null }
  | { kind: 'synced'; oldest: string | null }
  | { kind: 'partial'; oldest: string | null; failedLabels: readonly string[] }
  | { kind: 'offline'; oldest: string | null }

export const summarizeSync = (entries: readonly SyncEntryState[]): SyncSummary => {
  if (entries.length === 0) return { kind: 'idle' }
  const oldest = oldestSyncTime(entries.map((entry) => entry.syncedAt))
  if (entries.some((entry) => entry.status === 'loading')) return { kind: 'syncing', oldest }
  const failed = entries.filter((entry) => entry.status === 'error')
  if (failed.length === 0) return { kind: 'synced', oldest }
  if (failed.every((entry) => entry.unreachable)) return { kind: 'offline', oldest }
  return { kind: 'partial', oldest, failedLabels: [...new Set(failed.map((entry) => entry.label))] }
}

export const needsRetry = (summary: SyncSummary): boolean =>
  summary.kind === 'partial' || summary.kind === 'offline'

const RELATIVE_LIMIT_MINUTES = 60

const sinceSync = (oldest: string, now: Date): string => {
  const minutes = minutesBetween(oldest, now)
  if (minutes < 1) return 'just now'
  if (minutes < RELATIVE_LIMIT_MINUTES) return `${minutes} min ago`
  return formatClock(oldest, now)
}

export const syncLine = (summary: SyncSummary, now: Date): string => {
  switch (summary.kind) {
    case 'idle':
      return ''
    case 'syncing':
      return 'Syncing'
    case 'synced':
      return summary.oldest === null ? 'Synced' : `Synced ${sinceSync(summary.oldest, now)}`
    case 'partial': {
      const failed = joinWithAnd(summary.failedLabels)
      return summary.oldest === null
        ? capitalizeFirst(`${failed} didn't load.`)
        : `Synced ${formatClock(summary.oldest, now)}. ${capitalizeFirst(failed)} didn't refresh.`
    }
    case 'offline':
      return summary.oldest === null
        ? "Can't reach the server."
        : `Can't reach the server. Last synced ${formatClock(summary.oldest, now)}.`
  }
}

export const compactSyncLine = (summary: SyncSummary, now: Date): string => {
  switch (summary.kind) {
    case 'idle':
      return ''
    case 'syncing':
      return 'Syncing'
    case 'synced':
      return summary.oldest === null ? 'Synced' : capitalizeFirst(sinceSync(summary.oldest, now))
    case 'partial':
      return 'Not all of it refreshed'
    case 'offline':
      return "Can't reach the server"
  }
}
