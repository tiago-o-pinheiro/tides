import type { ReactNode } from 'react'
import type { UseQueryResult } from '@tides/react-kit'
import { loadFailureReason } from '../../core/http-errors'
import { syncTimeOf } from '../../core/sync/sync-time'
import { useNow } from '../../core/use-now'
import type { ChartHeight } from '../chart-frame'
import type { PillKind } from '../pill'
import { Plate, type PlateSpan } from '../plate'
import { StaleNote } from '../stale-note'
import { TextButton } from '../text-button'
import { ChartGhost } from './chart-ghost'
import { useFirstDraw } from './hooks/use-first-draw'
import './chart-panel.css'

const STALE_NOTE_TICK_MS = 60_000

interface ChartPanelProps<T> {
  title: string
  subtitle?: ReactNode
  badge?: PillKind | readonly PillKind[] | null
  actions?: ReactNode
  span?: PlateSpan
  query: UseQueryResult<T>
  kind?: 'chart' | 'lines'
  height?: ChartHeight
  isEmpty?: (data: T) => boolean
  emptyText?: string
  lead?: ReactNode
  footer?: ReactNode
  othersStillUpdate?: boolean
  children: (data: T, animate: boolean) => ReactNode
}

export const ChartPanel = <T,>({
  title,
  subtitle,
  badge = null,
  actions,
  span = 'full',
  query,
  kind = 'chart',
  height = 'regular',
  isEmpty,
  emptyText = '',
  lead,
  footer,
  othersStillUpdate = true,
  children,
}: ChartPanelProps<T>) => {
  const { data, error, isError, isLoading, refetch } = query
  const now = useNow(STALE_NOTE_TICK_MS)
  const animate = useFirstDraw(data !== undefined)
  const empty = data !== undefined && isEmpty !== undefined && isEmpty(data)
  const messageClass = `chart-panel__message${kind === 'chart' ? ` chart-panel__message--chart chart-panel__message--${height}` : ''}`

  const body = (() => {
    if (data === undefined && isError) {
      return (
        <div className={messageClass}>
          <p className="chart-panel__message-text">
            This {kind === 'chart' ? 'chart' : 'panel'} didn't load. {loadFailureReason(error)}
          </p>
          <TextButton onClick={refetch}>Try again</TextButton>
          {othersStillUpdate && <p className="t-meta">Other panels on this view still update.</p>}
        </div>
      )
    }
    if (data === undefined) return <ChartGhost kind={kind} height={height} />
    if (empty) {
      return (
        <div className={messageClass}>
          <p className="chart-panel__message-text">{emptyText}</p>
        </div>
      )
    }
    return children(data, animate)
  })()

  return (
    <Plate
      span={span}
      title={title}
      subtitle={subtitle}
      badge={badge}
      actions={actions}
      busy={isLoading}
    >
      {lead && <div className="chart-panel__lead">{lead}</div>}
      {data !== undefined && isError && (
        <StaleNote syncedAt={syncTimeOf(data)} now={now} onRetry={refetch} />
      )}
      <div className="chart-panel__body">{body}</div>
      {footer && data !== undefined && !empty && <div className="chart-panel__footer">{footer}</div>}
    </Plate>
  )
}
