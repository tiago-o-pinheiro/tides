import { useCallback, useEffect, useRef, useState } from 'react'
import { useQuery } from '@tides/react-kit'
import { type Models } from '@tides/models'
import { useAppActive } from '../../../common/components/ambient-motion/hooks/use-app-active'
import { apiClient, authStore } from '../../../core/services/auth'
import { dreamsCache } from '../../../core/services/cache'
import { dreamCursorAfter } from './dream-cursor'
import { dreamsKey, readDreamList, rememberDreams } from './dream-list-cache'

export const DREAM_PAGE_SIZE = 30

type UseJourneyDreamsArgs = {
  userId: string | null
  enabled: boolean
  fetchEnabled: boolean
  oldestShownDayKey: string | null
  ready: boolean
}

type DreamPaging = {
  userId: string | null
  cursor: string | null
  oldestFetchedDayKey: string | null
  fetchedFirstPage: boolean
  hasMore: boolean
  fetching: boolean
  failed: boolean
}

const freshPaging = (userId: string | null): DreamPaging => ({
  userId,
  cursor: null,
  oldestFetchedDayKey: null,
  fetchedFirstPage: false,
  hasMore: true,
  fetching: false,
  failed: false,
})

export const useJourneyDreams = ({
  userId,
  enabled,
  fetchEnabled,
  oldestShownDayKey,
  ready,
}: UseJourneyDreamsArgs) => {
  const appActive = useAppActive()
  const active = enabled && fetchEnabled && ready && userId !== null
  const paging = useRef<DreamPaging>(freshPaging(userId))
  const [hasMore, setHasMore] = useState(true)
  const [settledPages, setSettledPages] = useState(0)

  const list = useQuery<Models.DreamEntry[]>({
    queryKey: userId ? dreamsKey(userId) : ['dreams', 'none'],
    queryFn: async () => readDreamList(),
    enabled: false,
  })

  const fetchPage = useCallback(async (): Promise<void> => {
    const state = paging.current
    if (userId === null || state.fetching || !state.hasMore) return
    const session = authStore.getSessionSignal()
    if (session.aborted || authStore.getState().user?.id !== userId) return
    state.fetching = true
    state.failed = false
    try {
      const page = await apiClient.get<Models.DreamEntry[]>('/dreams', {
        params: {
          withLabels: true,
          limit: DREAM_PAGE_SIZE,
          ...(state.cursor !== null ? { cursor: state.cursor } : {}),
        },
      })
      if (session.aborted || paging.current !== state) return
      rememberDreams(page)
      const last = page[page.length - 1]
      state.fetchedFirstPage = true
      state.hasMore = page.length === DREAM_PAGE_SIZE
      if (last !== undefined) {
        state.cursor = dreamCursorAfter(userId, last)
        state.oldestFetchedDayKey = last.localDayKey
      }
      setHasMore(state.hasMore)
    } catch {
      if (!session.aborted && paging.current === state) state.failed = true
    } finally {
      state.fetching = false
      if (!session.aborted && paging.current === state) setSettledPages((count) => count + 1)
    }
  }, [userId])

  useEffect(() => {
    if (paging.current.userId === userId) return
    paging.current = freshPaging(userId)
    setHasMore(true)
  }, [userId])

  useEffect(() => {
    if (!active) return
    const state = paging.current
    if (state.fetching || state.failed || !state.hasMore) return
    const needsFirstPage = !state.fetchedFirstPage
    const stillAboveOldestShown =
      oldestShownDayKey !== null &&
      state.oldestFetchedDayKey !== null &&
      state.oldestFetchedDayKey >= oldestShownDayKey
    if (needsFirstPage || stillAboveOldestShown) void fetchPage()
  }, [active, oldestShownDayKey, settledPages, fetchPage])

  const wasForeground = useRef(appActive)
  useEffect(() => {
    const returned = appActive && !wasForeground.current
    wasForeground.current = appActive
    if (returned && active && paging.current.failed) void fetchPage()
  }, [appActive, active, fetchPage])

  const loadMore = useCallback(() => {
    if (!active) return
    void fetchPage()
  }, [active, fetchPage])

  const dreams = enabled ? (list.data ?? dreamsCache.read() ?? []) : []
  return { dreams, hasMore: enabled && hasMore, loadMore } as const
}
