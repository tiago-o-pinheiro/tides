import { useCallback, useEffect, useRef, useState } from 'react'
import { InteractionManager } from 'react-native'
import { setQueryData, useQuery } from '@tides/react-kit'
import { Models } from '@tides/models'
import { getNatalChartFromBirthData } from '@tides/astro'
import { buildWeeklyDigest, type WeeklyHoroscopeDigest } from '@tides/insights'
import { type SupportedLocale } from '@tides/translations'
import { apiClient, useAuth } from '../../../core/services/auth'
import { weeklyHoroscopeCache } from '../../../core/services/cache'
import { useLanguageContext } from '../../language/language-context'
import { currentLocalWeek, localWeekKey } from '../lib/local-week'
import { dispatchHoroscopeIfNeeded } from '../lib/horoscope-dispatch'
import { horoscopeQueryKey } from '../lib/horoscope-query-key'

const postedWeeks = new Set<string>()

// buildUserDigest walks a natal ephemeris and probes the week's transits
// day-by-day — heavy enough synchronous work to freeze the JS thread inline.
const runAfterInteractions = (): Promise<void> =>
  new Promise((resolve) => {
    InteractionManager.runAfterInteractions(() => resolve())
  })

const currentWeekDedupKey = (userId: string, language: SupportedLocale): string =>
  `${userId}|${language}|${localWeekKey(currentLocalWeek(new Date()).weekStart)}`

const fetchHoroscope = (
  locale: SupportedLocale,
): Promise<Models.InsightItem | null> =>
  apiClient
    .get<Models.InsightItem | null>('/insights/current', {
      params: { locale, cadence: 'horoscope' },
    })
    .then((row) => row ?? null)

const postHoroscope = (
  digest: WeeklyHoroscopeDigest,
  locale: SupportedLocale,
): Promise<Models.InsightItem | null> =>
  apiClient
    .post<Models.InsightItem | null, WeeklyHoroscopeDigest>(
      '/insights/horoscope',
      digest,
      { params: { locale } },
    )
    .then((row) => row ?? null)

const buildUserDigest = (user: Models.User): WeeklyHoroscopeDigest => {
  const { weekStart, weekEnd } = currentLocalWeek(new Date())
  const natalChart = getNatalChartFromBirthData(user)
  return buildWeeklyDigest({ natalChart, weekStart, weekEnd })
}

export type WeeklyHoroscopeStatus = 'pending' | 'ready' | 'absent'

export type UseWeeklyHoroscopeResult = {
  horoscope: Models.InsightItem | null
  status: WeeklyHoroscopeStatus
  retry: () => Promise<void>
}

export const useWeeklyHoroscope = (
  enabled: boolean,
): UseWeeklyHoroscopeResult => {
  const { language } = useLanguageContext()
  const { user } = useAuth()
  const [degraded, setDegraded] = useState(false)

  const query = useQuery<Models.InsightItem | null>({
    queryKey: horoscopeQueryKey(user?.id ?? 'none', language),
    enabled,
    queryFn: () => fetchHoroscope(language),
  })

  useEffect(() => {
    setDegraded(false)
  }, [language])

  useEffect(() => {
    if (!enabled || !query.isSuccess) return
    weeklyHoroscopeCache.write(query.data ?? null)
  }, [enabled, query.isSuccess, query.data])

  const dispatchingRef = useRef(false)

  useEffect(() => {
    if (!enabled || !user) return
    if (!query.isSuccess || query.data) return
    if (dispatchingRef.current) return

    const dedupKey = currentWeekDedupKey(user.id, language)
    if (postedWeeks.has(dedupKey)) return

    dispatchingRef.current = true
    void dispatchHoroscopeIfNeeded({
      existing: query.data ?? null,
      weekKey: dedupKey,
      hasPostedWeek: (key) => postedWeeks.has(key),
      markPostedWeek: (key) => postedWeeks.add(key),
      unmarkPostedWeek: (key) => postedWeeks.delete(key),
      buildDigest: () => runAfterInteractions().then(() => buildUserDigest(user)),
      postDigest: (digest) => postHoroscope(digest, language),
    })
      .then((row) => {
        if (row) {
          setQueryData(horoscopeQueryKey(user.id, language), row)
          weeklyHoroscopeCache.write(row)
          return
        }
        setDegraded(true)
      })
      .finally(() => {
        dispatchingRef.current = false
      })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, user, query.isSuccess, query.data, language])

  const retry = useCallback(async (): Promise<void> => {
    if (!enabled) return
    if (user) postedWeeks.delete(currentWeekDedupKey(user.id, language))
    setDegraded(false)
    await query.refetch()
  }, [enabled, user, language, query.refetch])

  const status: WeeklyHoroscopeStatus = !enabled
    ? 'absent'
    : query.data
      ? 'ready'
      : degraded || query.isError
        ? 'absent'
        : 'pending'

  return {
    horoscope: query.data ?? null,
    status,
    retry,
  }
}
