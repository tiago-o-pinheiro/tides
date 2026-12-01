import { useEffect, useRef } from 'react'
import { type Models } from '@tides/models'
import { useQuery } from '@tides/react-kit'
import { openThreadsCache, getPersistedCacheUserId } from '../../../../core/services/cache'
import { apiClient, useAuth } from '../../../../core/services/auth'
import { useAppActive } from '../../../../common/components/ambient-motion/hooks/use-app-active'
import { openThreadsKey } from './echoes-query-keys'

export const useOpenThreads = (viewActive = true) => {
  const { user } = useAuth()
  const userId = user?.id ?? null
  const query = useQuery<Models.OpenThreads>({
    queryKey: openThreadsKey(userId ?? 'none'),
    enabled: userId !== null,
    queryFn: () => apiClient.get<Models.OpenThreads>('/threads/open?limit=2'),
  })
  const held = useRef<{ userId: string | null; data: Models.OpenThreads | null }>({ userId, data: null })
  if (held.current.userId !== userId) held.current = { userId, data: null }
  if (query.data !== undefined) held.current.data = query.data
  useEffect(() => {
    let mounted = true
    void openThreadsCache.whenHydrated().then(() => {
      if (mounted && userId !== null && getPersistedCacheUserId() === userId) {
        openThreadsCache.seedQuery(openThreadsKey(userId))
      }
    })
    return () => { mounted = false }
  }, [userId])
  useEffect(() => {
    if (query.isSuccess && query.data !== undefined && userId !== null && getPersistedCacheUserId() === userId) {
      openThreadsCache.write(query.data)
    }
  }, [query.isSuccess, query.data, userId])
  const active = useAppActive()
  const wasActive = useRef(active)
  const { refetch } = query
  const loading = useRef(query.isLoading)
  loading.current = query.isLoading
  useEffect(() => {
    if (viewActive && userId !== null && !loading.current) void refetch()
  }, [viewActive, userId, refetch])
  useEffect(() => {
    const resumed = active && !wasActive.current
    wasActive.current = active
    if (resumed && userId !== null) void refetch()
  }, [active, userId, refetch])

  return { threads: userId === null ? null : held.current.data, isLoading: query.isLoading, isError: query.isError, refetch } as const
}
