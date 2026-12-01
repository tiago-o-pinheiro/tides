import { useQuery } from '@tides/react-kit'
import { formatCount, formatLongDate } from '../../../core/format'
import { adminQueries } from '../../../core/queries'
import { utcDayOf } from '../../../core/series'
import { useReportSync } from '../../../core/sync/use-report-sync'
import { DefinitionPopover } from '../../../ui/definition-popover'
import { LoadError } from '../../../ui/load-error'
import { PILL_LABELS, Pill } from '../../../ui/pill'
import { Plate } from '../../../ui/plate'
import { Skeleton } from '../../../ui/skeleton'
import {
  TIDES_PLUS_DECISION_DAY,
  calendarFraction,
  calendarTicks,
  paceReading,
  peopleFraction,
  peopleTicks,
  timeLeftText,
} from './milestone-math'
import { RulerGauge } from './ruler-gauge'
import './tides-plus-milestone.css'

export const TidesPlusMilestone = () => {
  const query = useQuery(adminQueries.pulse)
  useReportSync('the Tides+ milestone', adminQueries.pulse.queryKey, query)
  const { data: pulse, error, refetch } = query

  if (pulse === undefined) {
    return (
      <Plate span="wide" title="Tides+ returns" busy={query.isLoading}>
        {query.isError ? (
          <LoadError what="The milestone didn't load." error={error} onRetry={refetch} />
        ) : (
          <div className="tides-plus-milestone__ghost" aria-hidden>
            <Skeleton shape="line-long" />
            <Skeleton shape="line" />
            <Skeleton shape="line-long" />
          </div>
        )}
      </Plate>
    )
  }

  const { trigger } = pulse
  const today = utcDayOf(pulse.asOf)
  const now = new Date(pulse.asOf)
  const deadline = formatLongDate(trigger.deadline)
  const threshold = formatCount(trigger.threshold)
  const people = formatCount(trigger.monthlyActiveUsers)
  const timeLeft = timeLeftText(trigger.daysRemaining)
  const pace = paceReading(pulse, today)

  return (
    <Plate span="wide" title="Tides+ returns">
      <div className="tides-plus-milestone">
        <p className="t-milestone tides-plus-milestone__statement">
          Tides+ comes back at {threshold} people a month, or on {deadline}, whichever comes first.
        </p>
        <RulerGauge
          label={`People this month: ${people} of ${threshold}`}
          caption={
            <>
              <DefinitionPopover id="active-month">People this month</DefinitionPopover>: {people} of{' '}
              {threshold}
            </>
          }
          value={peopleFraction(trigger.monthlyActiveUsers, trigger.threshold)}
          ticks={peopleTicks(trigger.threshold)}
        />
        <RulerGauge
          label={`Calendar: today, ${deadline}, ${timeLeft}`}
          caption={`Calendar: today, ${deadline}, ${timeLeft}`}
          value={calendarFraction(today, TIDES_PLUS_DECISION_DAY, trigger.deadline)}
          ticks={calendarTicks(TIDES_PLUS_DECISION_DAY, trigger.deadline, now)}
        />
        {pace && (
          <p className="t-body tides-plus-milestone__pace">
            {pace.text}
            {pace.smallSample && <Pill>{PILL_LABELS.directional}</Pill>}
          </p>
        )}
      </div>
    </Plate>
  )
}
