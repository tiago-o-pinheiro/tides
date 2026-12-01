import { type Models } from '@tides/models'
import { useAuth } from '../../../../../core/services/auth'
import { useInsightPoller } from '../../../hooks/use-insight-poller'
import { dayReadingStateOf, type DayReadingState } from '../lib/day-reading-state'
import { isPendingEntryId } from '../lib/is-pending-entry'
import { readingOf } from '../lib/reading-of'
import { isSameLocalDay } from '../../../lib/same-local-day'

type UseDayReadingArgs = {
  entry: Models.MoodEntry | null
  safetyConcern: boolean
  paused?: boolean
}

export const useDayReading = ({ entry, safetyConcern, paused = false }: UseDayReadingArgs) => {
  const { user } = useAuth()
  const reflectionsEnabled = user?.aiReflectionsEnabled === true
  const pending = entry !== null && isPendingEntryId(entry.id)
  const safety = safetyConcern || entry?.safetyFlag === true
  const readableId = entry !== null && reflectionsEnabled && !pending && !safety && !paused ? entry.id : null
  const { insight, settled } = useInsightPoller(readableId)

  const reading: DayReadingState = dayReadingStateOf({
    safety,
    reading: readableId !== null && entry !== null ? readingOf(insight, entry.reflection.trim().length > 0) : null,
    pending,
    reflectionsEnabled,
    awaitingReading: entry !== null && isSameLocalDay(entry.capturedAt, new Date()),
  })

  return { reading, settled: entry !== null && settled } as const
}
