import type { Models } from '@tides/models'
import { useQuery } from '@tides/react-kit'
import { fallbackFires } from '../../../core/attention/attention-rules'
import { formatCount, formatPct, sharePct } from '../../../core/format'
import { adminQueries } from '../../../core/queries'
import { useReportSync } from '../../../core/sync/use-report-sync'
import { AttentionMark } from '../../../ui/attention-mark'
import { rangeLabel } from '../../../ui/period-control'
import { StatTile, type StatState } from '../../../ui/stat-tile'
import { callsOn, countedSinceText, fallbackTotals, hasCountedDays } from '../ai-math'
import { formatShareValue } from '../ai-text'
import { MonthSpendTile } from '../month-spend-tile'
import { ProjectionTile } from '../projection-tile'
import './ai-tiles.css'

interface AiTilesProps {
  range: Models.AdminRange
}

const PER_PERSON_RANGE: Models.AdminRange = 30

export const AiTiles = ({ range }: AiTilesProps) => {
  const options = adminQueries.aiUsage(range)
  const query = useQuery(options)
  const pulse = useQuery(adminQueries.pulse)
  useReportSync('AI usage', options.queryKey, query)
  useReportSync('the overview', adminQueries.pulse.queryKey, pulse)
  const { data: usage } = query
  const state: StatState = usage ? 'ready' : query.isError ? 'error' : 'loading'
  const retry = () => void query.refetch()
  const counted = usage ? hasCountedDays(usage) : false
  const now = usage ? new Date(usage.asOf) : new Date()
  const mau = usage?.projection.checkInMau ?? 0
  const fallback = usage ? fallbackTotals(usage) : { canned: 0, total: 0 }
  const today = pulse.data?.attention.fallbackToday
  const fires = pulse.data ? fallbackFires(pulse.data) : false

  const callsSub = (() => {
    if (!usage) return null
    const since = countedSinceText(usage, now)
    if (since) return since
    if (range === PER_PERSON_RANGE && mau > 0) return `${formatCount(Math.round(usage.totals.calls / mau))} per active person`
    return null
  })()

  return (
    <div className="stat-row ai-tiles" aria-label="AI use and cost">
      <StatTile
        label="Calls today"
        state={state}
        value={counted && usage ? formatCount(callsOn(usage, usage.window.endDay)) : 'Not yet'}
        muted={!counted}
        sub={counted ? 'since midnight UTC' : 'Not counted yet'}
        onRetry={retry}
      />
      <StatTile
        label={`Calls in ${rangeLabel(range)}`}
        state={state}
        value={formatCount(usage?.totals.calls ?? 0)}
        muted={usage?.totals.calls === 0}
        sub={callsSub}
        onRetry={retry}
      />
      <StatTile
        label="Fell back to canned"
        state={state}
        value={fallback.total === 0 ? 'None' : formatShareValue((fallback.canned / fallback.total) * 100)}
        {...(fallback.total === 0 ? { muted: true } : { suffix: '%' })}
        sub={
          fires && today ? (
            <span className="ai-tiles__attention">
              <AttentionMark />
              {formatPct(sharePct(today.canned, today.total))} today, {formatCount(today.canned)} of{' '}
              {formatCount(today.total)}
            </span>
          ) : fallback.total === 0 ? (
            'No insights written'
          ) : (
            `${formatCount(fallback.canned)} of ${formatCount(fallback.total)} insights`
          )
        }
        onRetry={retry}
      />
      <MonthSpendTile />
      <ProjectionTile />
    </div>
  )
}
