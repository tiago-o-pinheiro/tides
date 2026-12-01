import { type Models } from '@tides/models'
import { useQuery } from '@tides/react-kit'
import { apiClient } from '../../../../../core/services/auth'
import { useTodayEntry } from '../../../hooks/use-today-entry'
import { isPendingEntryId } from '../lib/is-pending-entry'

type UseDayEntryStateArgs = {
  entryId: string | null
  known: Models.MoodEntry | null
}

export type DayEntryStatus = 'loading' | 'ready' | 'missing' | 'error'

type DayEntryState = {
  entry: Models.MoodEntry | null
  status: DayEntryStatus
  retry: () => void
}

const isNotFound = (error: unknown): boolean =>
  typeof error === 'object' && error !== null && 'status' in error && error.status === 404

export const useDayEntryState = ({ entryId, known }: UseDayEntryStateArgs): DayEntryState => {
  const today = useTodayEntry().data ?? null
  const todaySettled = today !== null && !isPendingEntryId(today.id) ? today : null
  const reconciled = known !== null && isPendingEntryId(known.id) ? todaySettled : null
  const fromToday = known === null && today?.id === entryId ? today : null
  const fetchId =
    known === null && fromToday === null && entryId !== null && !isPendingEntryId(entryId) ? entryId : null

  const fetched = useQuery<Models.MoodEntry | null>({
    queryKey: ['mood-entries', 'one', fetchId ?? 'none'],
    enabled: fetchId !== null,
    queryFn: async () =>
      fetchId === null
        ? null
        : ((await apiClient.get<Models.MoodEntry | null>(`/mood-entries/${encodeURIComponent(fetchId)}`, { params: { withCaptureHour: true } })) ??
          null),
  })

  const entry = reconciled ?? known ?? fromToday ?? fetched.data ?? null
  const retry = (): void => void fetched.refetch()
  if (entry !== null) return { entry, status: 'ready', retry }
  if (fetchId === null) return { entry: null, status: 'loading', retry }
  if (fetched.isSuccess || (fetched.isError && isNotFound(fetched.error))) return { entry: null, status: 'missing', retry }
  return { entry: null, status: fetched.isError ? 'error' : 'loading', retry }
}
