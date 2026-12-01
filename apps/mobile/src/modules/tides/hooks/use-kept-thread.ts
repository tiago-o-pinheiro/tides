import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { type Models } from '@tides/models'
import { getQueryData, invalidateQueries, setQueryData, useQuery } from '@tides/react-kit'
import { apiClient, useAuth } from '../../../core/services/auth'
import { droppedThreadLabelsCache, getPersistedCacheUserId } from '../../../core/services/cache'
import { useHaze } from '../../../common/components/haze-host'
import { useAppActive } from '../../../common/components/ambient-motion/hooks/use-app-active'
import { useTranslate } from '../../language'
import { keptThreadKey } from '../lib/kept-thread-cache'
import { localDateString } from '../lib/local-date'
import { useLocalDayNow } from './use-local-day-now'
import { invalidateEchoes } from '../echoes/hooks/echoes-query-keys'
import { dayExtrasKey } from '../components/day-page/lib/day-extras-cache'

const pendingDrops = new Map<string, string>()

export const useKeptThread = () => {
  const { user } = useAuth()
  const userId = user?.id ?? null
  const haze = useHaze()
  const t = useTranslate()
  const dropping = useRef(false)
  const dayKey = localDateString(useLocalDayNow())
  const query = useQuery<Models.KeptThread | null>({
    queryKey: keptThreadKey(userId ?? 'none'),
    enabled: userId !== null,
    queryFn: async () => {
      const thread = await apiClient.get<Models.KeptThread | null>('/threads/kept')
      return thread !== null && userId !== null && pendingDrops.get(userId) === thread.id ? null : thread
    },
  })
  const dropped = useSyncExternalStore(droppedThreadLabelsCache.subscribe, droppedThreadLabelsCache.read)
  const hydrated = useSyncExternalStore(droppedThreadLabelsCache.subscribe, droppedThreadLabelsCache.isHydrated)
  const [pendingLabel, setPendingLabel] = useState<{ userId: string; label: string } | null>(null)
  const { refetch } = query
  const previousDay = useRef(dayKey)
  useEffect(() => {
    if (previousDay.current === dayKey) return
    previousDay.current = dayKey
    if (userId !== null) void refetch()
  }, [dayKey, userId, refetch])

  const active = useAppActive()
  const wasActive = useRef(active)
  useEffect(() => {
    const becameActive = active && !wasActive.current
    wasActive.current = active
    if (becameActive && userId !== null) void refetch()
  }, [active, userId, refetch])

  const drop = useCallback(async (): Promise<boolean> => {
    if (userId === null || dropping.current) return false
    const key = keptThreadKey(userId)
    const previous = getQueryData<Models.KeptThread | null>(key)
    if (previous == null) return false
    dropping.current = true
    pendingDrops.set(userId, previous.id)
    setQueryData(key, null)
    setPendingLabel({ userId, label: previous.label })
    try {
      await apiClient.delete<void>(`/threads/${encodeURIComponent(previous.id)}`)
      const current = getQueryData<Models.KeptThread | null>(key)
      if (current === null || current?.id === previous.id) setQueryData(key, null)
      invalidateQueries(dayExtrasKey(previous.sourceEntryId))
      await droppedThreadLabelsCache.whenHydrated()
      if (getPersistedCacheUserId() === userId) {
        droppedThreadLabelsCache.write([...(droppedThreadLabelsCache.read() ?? []), previous.label])
      }
      const settled = getQueryData<Models.KeptThread | null>(key) ?? null
      invalidateEchoes(userId)
      setQueryData(key, settled)
      return true
    } catch {
      if (getQueryData(key) === null) setQueryData(key, previous)
      haze.show({ message: t('today.thread.failed.haze'), tone: 'unmet', dedupeKey: 'today.thread.failed' })
      return false
    } finally {
      dropping.current = false
      setPendingLabel(null)
      if (pendingDrops.get(userId) === previous.id) pendingDrops.delete(userId)
    }
  }, [userId, haze, t])

  const thread = userId === null ? null : query.data ?? null
  const suppressedLabels = userId === null
    ? []
    : [...new Set([
      ...(getPersistedCacheUserId() === userId ? dropped ?? [] : []),
      ...(pendingLabel?.userId === userId ? [pendingLabel.label] : []),
      ...(thread ? [thread.label] : []),
    ])]
  return {
    thread,
    drop,
    isLoading: query.isLoading || (userId !== null && !hydrated),
    suppressedLabels,
  } as const
}
