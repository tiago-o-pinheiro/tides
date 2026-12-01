import { useEffect } from 'react'
import { type Models } from '@tides/models'
import { useQuery } from '@tides/react-kit'
import { apiClient } from '../../../../../core/services/auth'
import { readDreamList } from '../../../hooks/dream-list-cache'

export const dreamPageKey = (dreamId: string) => ['dreams', 'page', dreamId] as const

export const useDreamPage = (dreamId: string) => {
  const query = useQuery<Models.DreamPage>({
    queryKey: dreamPageKey(dreamId),
    queryFn: () => apiClient.get<Models.DreamPage>(`/dreams/${encodeURIComponent(dreamId)}/page`),
  })
  const { refetch, isSuccess } = query

  useEffect(() => {
    if (isSuccess) void refetch()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dreamId])

  const cached = readDreamList().find((dream) => dream.id === dreamId)
  const page: Models.DreamPage | null = query.data ?? (cached ? { dream: cached, labels: [], support: false, extractionState: 'off', before: null, after: null } : null)
  return { page, failed: query.isError && page === null, retry: refetch } as const
}
