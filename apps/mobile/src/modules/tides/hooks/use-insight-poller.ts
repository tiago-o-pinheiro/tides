import { useEffect, useRef, useState } from 'react'
import { AppState } from 'react-native'
import * as Sentry from '@sentry/react-native'
import { getQueryData, useQuery } from '@tides/react-kit'
import { Models } from '@tides/models'
import { duration } from '@tides/styleguide'
import { apiClient, useAuth } from '../../../core/services/auth'
import { currentInsightCache, weeklyReflectionCache } from '../../../core/services/cache'
import { useLanguageContext } from '../../language/language-context'
import { isWeeklyForCompletedWeek } from '../lib/weekly-window'
import { subscribeInsightReconcile } from './insight-reconcile-signal'
import { subscribeWeeklyReflectionMayBeDue } from './weekly-reflection-signal'


const POLL_INTERVAL_MS = 2000
const SLOW_POLL_INTERVAL_MS = 5000
const FAST_POLL_WINDOW_MS = 30_000
const POLL_CEILING_MS = duration.waitRest

const WEEKLY_POLL_INTERVAL_MS = 3000
const WEEKLY_POLL_CEILING_MS = 30_000

const reportedCannedFallbackEntryIds = new Set<string>()

const reportCannedFallback = (insight: Models.InsightItem, language: string): void => {
  if (insight.moodEntryId === null) return
  if (insight.cadence !== 'daily' || insight.source !== 'canned') return
  if (insight.localeSubstituted === true) return
  if (reportedCannedFallbackEntryIds.has(insight.moodEntryId)) return
  reportedCannedFallbackEntryIds.add(insight.moodEntryId)

  Sentry.captureMessage('AI insight failed; served canned fallback', {
    level: 'error',
    tags: {
      operation: 'post-entry-insight',
      cadence: insight.cadence,
      source: insight.source,
    },
    extra: {
      moodEntryId: insight.moodEntryId,
      locale: insight.locale,
      language,
    },
  })
}

const isForeground = (state: string | undefined): boolean =>
  state !== 'inactive' && state !== 'background'

const useAppForeground = (): boolean => {
  const [appForeground, setAppForeground] = useState(() => isForeground(AppState.currentState))
  useEffect(() => {
    setAppForeground(isForeground(AppState.currentState))
    const subscription = AppState.addEventListener('change', (nextState) => {
      setAppForeground(nextState === 'active')
    })
    return () => subscription.remove()
  }, [])
  return appForeground
}

export const useInsightPoller = (
  moodEntryId: string | null,
): { insight: Models.InsightItem | null; settled: boolean } => {
  const { language } = useLanguageContext()
  const [appForeground, setAppForeground] = useState(() => isForeground(AppState.currentState))
  const query = useQuery<Models.InsightItem | null>({
    queryKey: ['insight', moodEntryId ?? 'none', language],
    enabled: moodEntryId !== null && appForeground,
    queryFn: async () => {
      if (!moodEntryId) return null
      return (
        (await apiClient.get<Models.InsightItem | null>('/insights', {
          params: { moodEntryId, locale: language },
        })) ?? null
      )
    },
  })

  const startedAtRef = useRef<{ id: string; at: number } | null>(null)
  const refetchRef = useRef(query.refetch)
  refetchRef.current = query.refetch
  const hasInsightRef = useRef(false)
  hasInsightRef.current = query.data !== undefined && query.data !== null
  const requestInFlightRef = useRef(false)
  requestInFlightRef.current = query.isLoading
  const firstAttemptDoneForRef = useRef<string | null>(null)
  if (moodEntryId !== null && (query.data !== undefined || query.isError)) firstAttemptDoneForRef.current = moodEntryId
  const [pollWindow, setPollWindow] = useState(0)
  const appForegroundRef = useRef(appForeground)
  appForegroundRef.current = appForeground
  const moodEntryIdRef = useRef(moodEntryId)
  moodEntryIdRef.current = moodEntryId
  const languageRef = useRef(language)
  languageRef.current = language

  useEffect(() => {
    if (!moodEntryId) return undefined
    if (query.data) return undefined
    if (!appForeground || !isForeground(AppState.currentState)) return undefined

    if (!startedAtRef.current || startedAtRef.current.id !== moodEntryId) {
      startedAtRef.current = { id: moodEntryId, at: Date.now() }
    } else if (Date.now() - startedAtRef.current.at >= POLL_CEILING_MS) {
      startedAtRef.current = { id: moodEntryId, at: Date.now() }
    }

    let cancelled = false
    let timer: ReturnType<typeof setTimeout> | undefined
    const scheduleNextPoll = (): void => {
      if (cancelled) return
      const started = startedAtRef.current
      if (!started || started.id !== moodEntryId) return
      const elapsed = Date.now() - started.at
      if (elapsed >= POLL_CEILING_MS) return
      timer = setTimeout(() => {
        const current = startedAtRef.current
        if (!current || current.id !== moodEntryId) return
        if (Date.now() - current.at >= POLL_CEILING_MS) return
        if (!appForegroundRef.current) return
        if (requestInFlightRef.current) {
          scheduleNextPoll()
          return
        }
        void refetchRef.current().finally(scheduleNextPoll)
      }, elapsed < FAST_POLL_WINDOW_MS ? POLL_INTERVAL_MS : SLOW_POLL_INTERVAL_MS)
    }
    scheduleNextPoll()
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [moodEntryId, query.data, pollWindow, appForeground])

  useEffect(() => {
    setAppForeground(isForeground(AppState.currentState))
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState !== 'active') {
        appForegroundRef.current = false
        setAppForeground(false)
        return
      }
      appForegroundRef.current = true
      setAppForeground(true)
      const currentId = moodEntryIdRef.current
      if (currentId === null || hasInsightRef.current) return
      startedAtRef.current = { id: currentId, at: Date.now() }
      setPollWindow((count) => count + 1)
      const neverFetched =
        getQueryData(['insight', currentId, languageRef.current]) === undefined
      if (neverFetched) return
      void refetchRef.current()
    })
    return () => subscription.remove()
  }, [])

  useEffect(() => {
    const insight = query.data
    if (!insight) return
    reportCannedFallback(insight, language)
  }, [query.data, language])

  useEffect(() => {
    if (!moodEntryId) return undefined
    return subscribeInsightReconcile((reconciledId) => {
      if (reconciledId !== moodEntryId) return
      if (!appForegroundRef.current) return
      startedAtRef.current = { id: moodEntryId, at: Date.now() }
      setPollWindow((count) => count + 1)
      void refetchRef.current()
    })
  }, [moodEntryId])

  return {
    insight: query.data ?? null,
    settled: moodEntryId === null || firstAttemptDoneForRef.current === moodEntryId,
  }
}

let confirmedCurrentInsightUserId: string | null = null

export const useCurrentInsight = (
  enabled: boolean,
): { insight: Models.InsightItem | null; isLoading: boolean } => {
  const { language } = useLanguageContext()
  const { user } = useAuth()
  const userId = user?.id ?? null
  const query = useQuery<Models.InsightItem | null>({
    queryKey: ['insight', 'current', userId ?? 'none', language],
    enabled,
    queryFn: async () =>
      (await apiClient.get<Models.InsightItem | null>('/insights/current', {
        params: { locale: language },
      })) ?? null,
  })

  useEffect(() => {
    if (!enabled || userId === null || confirmedCurrentInsightUserId === userId) {
      return
    }
    if (query.isLoading) {
      confirmedCurrentInsightUserId = userId
      return
    }
    if (query.isSuccess) {
      confirmedCurrentInsightUserId = userId
      void query.refetch()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, userId, query.isLoading, query.isSuccess])

  useEffect(() => {
    if (!enabled || !query.isSuccess) return
    currentInsightCache.write(query.data ?? null)
  }, [enabled, query.isSuccess, query.data])

  return {
    insight: query.data ?? null,
    isLoading: query.isLoading,
  }
}

export const useWeeklyReflection = (
  enabled: boolean,
): { weekly: Models.InsightItem | null; isLoading: boolean } => {
  const { language } = useLanguageContext()
  const { user } = useAuth()
  const weeklyEnabled = enabled
  const userId = user?.id ?? null
  const appForeground = useAppForeground()
  const weeklyFetching = weeklyEnabled && appForeground
  const query = useQuery<Models.InsightItem | null>({
    queryKey: ['insight', 'current', 'weekly', userId ?? 'none', language],
    enabled: weeklyFetching,
    queryFn: async () =>
      (await apiClient.get<Models.InsightItem | null>('/insights/current', {
        params: { locale: language, cadence: 'weekly' },
      })) ?? null,
  })

  useEffect(() => {
    if (!weeklyEnabled || !query.isSuccess) return
    weeklyReflectionCache.write(query.data ?? null)
  }, [weeklyEnabled, query.isSuccess, query.data])

  const refetchRef = useRef(query.refetch)
  refetchRef.current = query.refetch

  const seededFromPersistedCacheRef = useRef<boolean | null>(null)
  if (seededFromPersistedCacheRef.current === null && weeklyFetching) {
    seededFromPersistedCacheRef.current = query.isSuccess
  }
  const [pollingUntil, setPollingUntil] = useState(0)
  const pollingUntilRef = useRef(pollingUntil)
  pollingUntilRef.current = pollingUntil
  const weeklyFetchingRef = useRef(weeklyFetching)
  weeklyFetchingRef.current = weeklyFetching
  const fetchedOnceRef = useRef(false)
  fetchedOnceRef.current = query.isSuccess
  const reconciliationPendingRef = useRef(false)

  useEffect(() => {
    if (!weeklyFetching) return
    const reconciliationPending = reconciliationPendingRef.current
    reconciliationPendingRef.current = false
    const reconcileOnReturn =
      reconciliationPending && fetchedOnceRef.current && Date.now() >= pollingUntilRef.current
    if (seededFromPersistedCacheRef.current === true) {
      seededFromPersistedCacheRef.current = false
      if (isWeeklyForCompletedWeek(query.data, new Date())) return
      void refetchRef.current()
      return
    }
    if (!reconcileOnReturn) return
    if (isWeeklyForCompletedWeek(query.data, new Date())) return
    void refetchRef.current()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weeklyFetching])

  useEffect(() => {
    if (!weeklyEnabled) return undefined
    return subscribeWeeklyReflectionMayBeDue(() => {
      if (!weeklyFetchingRef.current) reconciliationPendingRef.current = true
      setPollingUntil(Date.now() + WEEKLY_POLL_CEILING_MS)
    })
  }, [weeklyEnabled])

  useEffect(() => {
    if (!weeklyEnabled || pollingUntil === 0) return undefined
    if (!appForeground || !isForeground(AppState.currentState)) return undefined
    if (Date.now() >= pollingUntil) return undefined
    if (isWeeklyForCompletedWeek(query.data, new Date())) return undefined
    const interval = setInterval(() => {
      if (Date.now() >= pollingUntil) {
        setPollingUntil(0)
        return
      }
      void refetchRef.current()
    }, WEEKLY_POLL_INTERVAL_MS)
    return () => clearInterval(interval)
  }, [weeklyEnabled, pollingUntil, query.data, appForeground])

  return {
    weekly: weeklyEnabled ? query.data ?? null : null,
    isLoading: weeklyEnabled && query.isLoading,
  }
}
