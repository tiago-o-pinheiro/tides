import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { setQueryData, useQuery } from '@tides/react-kit'
import { type Models } from '@tides/models'
import { useAppActive } from '../../../common/components/ambient-motion/hooks/use-app-active'
import { useAuth } from '../../../core/services/auth'
import { journeyCache } from '../../../core/services/cache'
import { useLanguage } from '../../language'
import { getActiveLanguage } from '../../language/active-language'
import { subscribeInsightReconcile } from './insight-reconcile-signal'
import { moodEntriesKey, persistJourneyEntries } from './journey-list-cache'
import { DIARY_LANGUAGE_CHANGED, fetchJourneyArchiveThrough, fetchJourneyFirstPage, fetchJourneyPageAfter, JOURNEY_PAGE_SIZE } from './journey-pages'

export const mergeJourneyArchive = (
  freshFirstPage: readonly Models.MoodEntry[],
  cachedList: readonly Models.MoodEntry[],
): Models.MoodEntry[] => {
  if (cachedList.length === 0) return [...freshFirstPage]
  const freshIds = new Set(freshFirstPage.map((entry) => entry.id))
  const oldestFreshCapturedAt =
    freshFirstPage.length > 0 ? freshFirstPage[freshFirstPage.length - 1]?.capturedAt ?? null : null
  const tail = cachedList.filter((entry) => {
    if (freshIds.has(entry.id)) return false
    if (oldestFreshCapturedAt === null) return true
    return entry.capturedAt < oldestFreshCapturedAt
  })
  return [...freshFirstPage, ...tail]
}

export type DiaryPaging = {
  hasNextPage: boolean
  isFetchingNextPage: boolean
  nextPageFailed: boolean
  loadNextPage: () => void
  retryNextPage: () => void
  retryFirstPage: () => void
}

let confirmedDiaryUserId: string | null = null

export const useDiaryEntries = (active: boolean) => {
  const { user } = useAuth()
  const userId = user?.id ?? null
  const appActive = useAppActive()
  const { language } = useLanguage()

  const query = useQuery<Models.MoodEntry[]>({
    queryKey: userId ? moodEntriesKey(userId) : ['mood-entries', 'none'],
    queryFn: fetchJourneyFirstPage,
  })
  const { data, isLoading, isError } = query

  const [extraPages, setExtraPages] = useState<Models.MoodEntry[]>([])
  const [hasNextPage, setHasNextPage] = useState(true)
  const [isFetchingNextPage, setIsFetchingNextPage] = useState(false)
  const [nextPageFailed, setNextPageFailed] = useState(false)
  const isFetchingNextPageRef = useRef(false)
  const firstPageTailRef = useRef<string | null | undefined>(undefined)

  useEffect(() => {
    if (!query.isSuccess || !query.data) return
    const freshPage = query.data
    const tail = freshPage[freshPage.length - 1]?.id ?? null
    if (tail === firstPageTailRef.current) return
    firstPageTailRef.current = tail
    setHasNextPage(freshPage.length === JOURNEY_PAGE_SIZE)

    let live = true
    const applyMerge = (): void => {
      if (!live) return
      const merged = mergeJourneyArchive(freshPage, journeyCache.read() ?? [])
      setExtraPages(merged.slice(freshPage.length))
    }
    if (journeyCache.isHydrated()) applyMerge()
    else void journeyCache.whenHydrated().then(applyMerge)
    return () => {
      live = false
    }
  }, [query.isSuccess, query.data])

  useEffect(() => {
    if (userId === null || confirmedDiaryUserId === userId) return
    if (query.isLoading) {
      confirmedDiaryUserId = userId
      return
    }
    if (query.isSuccess) {
      confirmedDiaryUserId = userId
      void query.refetch()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, query.isLoading, query.isSuccess])

  const refetchRef = useRef(query.refetch)
  refetchRef.current = query.refetch
  const wasForeground = useRef(active && appActive)
  useEffect(() => {
    const foreground = active && appActive
    const returned = foreground && !wasForeground.current
    wasForeground.current = foreground
    if (returned && userId !== null) void refetchRef.current()
  }, [active, appActive, userId])

  useEffect(() => subscribeInsightReconcile(() => void refetchRef.current()), [])

  const entries = useMemo<Models.MoodEntry[]>(() => {
    const seen = new Set<string>()
    const merged: Models.MoodEntry[] = []
    for (const entry of [...(data ?? []), ...extraPages]) {
      if (seen.has(entry.id)) continue
      seen.add(entry.id)
      merged.push(entry)
    }
    return merged
  }, [data, extraPages])

  const entriesRef = useRef(entries)
  entriesRef.current = entries
  const previousLanguage = useRef(language)
  const refreshGeneration = useRef(0)
  const languageChanged = previousLanguage.current !== language
  useEffect(() => {
    if (previousLanguage.current === language) return
    previousLanguage.current = language
    if (userId === null) return
    const generation = ++refreshGeneration.current
    setNextPageFailed(false)
    const oldestId = entriesRef.current.at(-1)?.id ?? null
    const withoutCards = entriesRef.current.map((entry) => entry.diaryCard ? { ...entry, diaryCard: { ...entry.diaryCard, title: null } } : entry)
    const first = withoutCards.slice(0, JOURNEY_PAGE_SIZE)
    firstPageTailRef.current = first.at(-1)?.id ?? null
    persistJourneyEntries(withoutCards)
    setQueryData(moodEntriesKey(userId), first)
    setExtraPages(withoutCards.slice(JOURNEY_PAGE_SIZE))
    let live = true
    void fetchJourneyArchiveThrough(oldestId, language).then(({ entries: refreshed, hasNextPage: hasNext }) => {
      if (!live || refreshGeneration.current !== generation) return
      const firstPage = refreshed.slice(0, JOURNEY_PAGE_SIZE)
      firstPageTailRef.current = firstPage.at(-1)?.id ?? null
      persistJourneyEntries(refreshed)
      setQueryData(moodEntriesKey(userId), firstPage)
      setExtraPages(refreshed.slice(JOURNEY_PAGE_SIZE))
      setHasNextPage(hasNext)
    }).catch(() => {})
    return () => { live = false }
  }, [language, userId])

  useEffect(() => {
    if (!languageChanged && entries.length > 0) persistJourneyEntries(entries)
  }, [entries, languageChanged])

  const fetchNextPage = useCallback(() => {
    if (isFetchingNextPageRef.current || !hasNextPage) return
    const last = entries[entries.length - 1]
    if (!last) return
    isFetchingNextPageRef.current = true
    setIsFetchingNextPage(true)
    setNextPageFailed(false)
    const requestedLanguage = language
    void fetchJourneyPageAfter(last.id, requestedLanguage)
      .then((page) => {
        setExtraPages((previous) => [...previous, ...page])
        setHasNextPage(page.length === JOURNEY_PAGE_SIZE)
      })
      .catch((error: unknown) => {
        if (error instanceof Error && error.message === DIARY_LANGUAGE_CHANGED) return
        if (getActiveLanguage() !== requestedLanguage) return
        setNextPageFailed(true)
      })
      .finally(() => {
        isFetchingNextPageRef.current = false
        setIsFetchingNextPage(false)
      })
  }, [entries, hasNextPage, language])

  const loadNextPage = useCallback(() => {
    if (nextPageFailed) return
    fetchNextPage()
  }, [fetchNextPage, nextPageFailed])

  const isRetryingFirstPageRef = useRef(false)
  const retryFirstPage = useCallback(() => {
    if (isRetryingFirstPageRef.current) return
    isRetryingFirstPageRef.current = true
    void refetchRef.current().finally(() => {
      isRetryingFirstPageRef.current = false
    })
  }, [])

  const paging = useMemo<DiaryPaging>(
    () => ({
      hasNextPage,
      isFetchingNextPage,
      nextPageFailed,
      loadNextPage,
      retryNextPage: fetchNextPage,
      retryFirstPage,
    }),
    [hasNextPage, isFetchingNextPage, nextPageFailed, loadNextPage, fetchNextPage, retryFirstPage],
  )

  return { entries, isLoading, isError, paging } as const
}
