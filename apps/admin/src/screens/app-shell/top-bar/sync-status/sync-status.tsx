import {
  compactSyncLine,
  needsRetry,
  syncLine,
  type SyncSummary,
} from '../../../../core/sync/sync-summary'
import { AttentionMark } from '../../../../ui/attention-mark'
import './sync-status.css'

interface SyncStatusProps {
  summary: SyncSummary
  now: Date
  compact: boolean
}

export const SyncStatus = ({ summary, now, compact }: SyncStatusProps) => {
  const sentence = syncLine(summary, now)
  const flagged = needsRetry(summary)

  return (
    <p className={`sync-status${flagged ? ' sync-status--flagged' : ''}`}>
      {flagged && <AttentionMark />}
      {compact ? (
        <>
          <span aria-hidden>{compactSyncLine(summary, now)}</span>
          <span className="visually-hidden">{sentence}</span>
        </>
      ) : (
        <span>{sentence}</span>
      )}
    </p>
  )
}
