import { type Models } from '@tides/models'
import type { TranslateFn } from '../../../language'
import { formatWeekWindowLabel } from '../../hooks/journey-date'

export const weeklyRangeLabel = (weekly: Models.InsightItem, t: TranslateFn): string | null => {
  const startKey = weekly.contextJson?.weekStart
  const endKey = weekly.contextJson?.weekEnd
  const start = startKey ? new Date(`${startKey}T12:00:00`) : null
  const endExclusive = endKey ? new Date(`${endKey}T12:00:00`) : null
  const end = endExclusive === null ? null : new Date(
    endExclusive.getFullYear(), endExclusive.getMonth(), endExclusive.getDate() - 1,
  )
  return start && end && Number.isFinite(start.getTime()) && Number.isFinite(end.getTime())
    ? formatWeekWindowLabel(start, end, t)
    : null
}
