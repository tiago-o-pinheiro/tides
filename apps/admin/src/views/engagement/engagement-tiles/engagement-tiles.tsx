import type { Models } from '@tides/models'
import { useQuery } from '@tides/react-kit'
import { countNoun, formatCount, formatDay } from '../../../core/format'
import { adminQueries } from '../../../core/queries'
import { isSmallSample } from '../../../core/sample'
import { useReportSync } from '../../../core/sync/use-report-sync'
import { rangeText } from '../../../ui/period-control'
import { StatTile, type StatState } from '../../../ui/stat-tile'
import { sumShown } from '../../../ui/suppressed-value'
import { GAP_LABELS, fullWeeks, habitBucket, latestFullWeek, usualGap } from '../engagement-text'

interface EngagementTilesProps {
  range: Models.AdminRange
}

export const EngagementTiles = ({ range }: EngagementTilesProps) => {
  const options = adminQueries.engagement(range)
  const query = useQuery(options)
  useReportSync('engagement', options.queryKey, query)
  const { data: engagement } = query
  const state: StatState = engagement ? 'ready' : query.isError ? 'error' : 'loading'
  const retry = () => void query.refetch()

  const latest = engagement ? latestFullWeek(engagement.checkInsPerWeek) : null
  const habit = latest ? habitBucket(latest) : null
  const gap = engagement ? usualGap(engagement.gaps) : null
  const reflections = engagement?.reflections
  const dreamWeeks = engagement ? fullWeeks(engagement.dreamsPerWeek) : []
  const dreams = sumShown(dreamWeeks.map((week) => week.value))
  const allDreamsHidden = dreamWeeks.length > 0 && dreams.hiddenCount === dreamWeeks.length
  const now = engagement ? new Date(engagement.asOf) : new Date()

  return (
    <div className="stat-row" aria-label="Depth of the habit">
      {engagement && habit === null ? (
        <StatTile label="Check-in days" value="Not yet" muted sub="No full week of check-ins yet" />
      ) : (
        <StatTile
          label="Check-in days"
          definitionId="check-in-days"
          state={state}
          value={habit?.value ?? ''}
          suffix={habit?.key === '1' ? 'day a week' : 'days a week'}
          smallSample={latest ? isSmallSample(latest.people) : false}
          sub={latest ? `median of ${countNoun(latest.people, 'person', 'people')}, week of ${formatDay(latest.weekStart, now)}` : null}
          onRetry={retry}
        />
      )}
      <StatTile
        label="Wrote a reflection"
        state={state}
        value={typeof reflections?.writtenPct === 'number' ? formatCount(Math.round(reflections.writtenPct)) : '0'}
        suffix="%"
        muted={reflections?.total === 0}
        smallSample={reflections ? isSmallSample(reflections.total) : false}
        sub={
          reflections
            ? reflections.total === 0
              ? `No check-ins in ${rangeText(range)}`
              : `of ${countNoun(reflections.total, 'check-in', 'check-ins')}`
            : null
        }
        onRetry={retry}
      />
      {engagement && gap === null ? (
        <StatTile label="Usual gap" value="Not yet" muted sub="Needs two check-ins from someone" />
      ) : (
        <StatTile
          label="Usual gap"
          definitionId="usual-gap"
          state={state}
          value={gap ? GAP_LABELS[gap] : ''}
          sub="median"
          onRetry={retry}
        />
      )}
      <StatTile
        label="Dream entries"
        state={allDreamsHidden ? 'hidden' : state}
        value={formatCount(dreams.total)}
        muted={dreams.total === 0}
        sub={
          dreams.hiddenCount > 0
            ? `in the weeks shown, ${countNoun(dreams.hiddenCount, 'week', 'weeks')} hidden`
            : 'in the weeks shown'
        }
        onRetry={retry}
      />
    </div>
  )
}
