import { useEffect } from 'react'
import { useQuery } from '@tides/react-kit'
import { Models } from '@tides/models'
import { apiClient } from '../../../core/services/auth'
import { getLocalDayRange } from './use-local-day-range'
import { writeTodayEntryCache } from './use-today-entry-cache'
import { useLocalDayNow } from './use-local-day-now'

const fetchedRanges = new Set<string>()

export const useTodayEntry = () => {
  const range = getLocalDayRange(useLocalDayNow())
  const query = useQuery<Models.MoodEntry | null>({
    queryKey: ['mood-entries', 'today', range.from],
    queryFn: async () =>
      (await apiClient.get<Models.MoodEntry | null>('/mood-entries/today', {
        params: { ...range, withCaptureHour: true },
      })) ?? null,
  })

  useEffect(() => {
    if (fetchedRanges.has(range.from)) return
    if (query.isLoading) {
      fetchedRanges.add(range.from)
      return
    }
    if (query.isSuccess) {
      fetchedRanges.add(range.from)
      void query.refetch()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [range.from, query.isLoading, query.isSuccess])

  useEffect(() => {
    if (!query.isSuccess) return
    writeTodayEntryCache(range.from, query.data ?? null)
  }, [query.isSuccess, query.data, range.from])

  return query
}
