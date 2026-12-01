import { useSyncExternalStore } from 'react'
import { env } from '../../../core/env'
import { ENVIRONMENT_LABELS } from '../../../core/environment'
import { syncStore } from '../../../core/sync/sync-store'
import { needsRetry, summarizeSync } from '../../../core/sync/sync-summary'
import { useNow } from '../../../core/use-now'
import { Icon } from '../../../ui/icon'
import { SyncStatus } from './sync-status'
import './top-bar.css'

const SYNC_LINE_TICK_MS = 30_000

interface TopBarProps {
  compact: boolean
}

export const TopBar = ({ compact }: TopBarProps) => {
  const entries = useSyncExternalStore(syncStore.subscribe, syncStore.entries)
  const now = useNow(SYNC_LINE_TICK_MS)
  const summary = summarizeSync(entries)
  const isSyncing = summary.kind === 'syncing'
  const actionLabel = needsRetry(summary) ? 'Retry' : 'Refresh'

  return (
    <header className={`top-bar${compact ? ' top-bar--compact' : ''}`}>
      {compact ? (
        <Icon name="crescent" size="mark" label="Tides admin" />
      ) : (
        <span className="top-bar__environment">
          <span className="top-bar__environment-dot" aria-hidden />
          {ENVIRONMENT_LABELS[env.environment]}
        </span>
      )}

      <div className="top-bar__sync">
        <SyncStatus summary={summary} now={now} compact={compact} />
        <button
          type="button"
          className={`refresh-button${compact ? ' refresh-button--icon' : ''}`}
          aria-label={compact ? actionLabel : undefined}
          data-syncing={isSyncing}
          disabled={isSyncing || summary.kind === 'idle'}
          onClick={() => void syncStore.refetchAll()}
        >
          <span className="refresh-button__icon">
            <Icon name="refresh" />
          </span>
          {!compact && <span>{actionLabel}</span>}
        </button>
      </div>
    </header>
  )
}
