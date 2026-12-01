import { useEffect } from 'react'
import { AppState } from 'react-native'
import { localDayKeyOf } from '@tides/astro'
import { useQuery } from '@tides/react-kit'
import { Models } from '@tides/models'
import { type SupportedLocale } from '@tides/translations'
import { usePlatformFeature } from '@tides/ui/hooks/use-platform-feature'
import { apiClient, useAuth } from '../../../core/services/auth'
import { activeInsightsCache } from '../../../core/services/cache'
import { useLanguageContext } from '../../language/language-context'
import { isAstrologyItem } from '../lib/is-astrology-item'

const DAY_KEY_CHECK_INTERVAL_MS = 5 * 60 * 1000

const deviceCivilDayKey = (): string =>
  localDayKeyOf(new Date(), Intl.DateTimeFormat().resolvedOptions().timeZone)

type ActiveInsightsPayload =
  | Models.InsightItem[]
  | {
      items: Models.InsightItem[]
      leaning?: Models.InsightItem | null
    }

const fetchActiveInsights = (
  locale: SupportedLocale,
): Promise<ActiveInsightsPayload> =>
  apiClient.get<ActiveInsightsPayload>('/insights/active', {
    params: {
      locale,
      clientTimeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      withPatternCards: true,
    },
  })

const itemsOf = (payload: ActiveInsightsPayload | undefined): Models.InsightItem[] => {
  if (payload === undefined) return []
  return Array.isArray(payload) ? payload : payload.items
}

const leaningOf = (payload: ActiveInsightsPayload | undefined): Models.InsightItem | null => {
  if (payload === undefined || Array.isArray(payload)) return null
  return payload.leaning ?? null
}

export type UseActiveInsightsResult = {
  insights: Models.InsightItem[]
  leaning: Models.InsightItem | null
  isLoading: boolean
  isError: boolean
  refetch: () => Promise<void>
}

let confirmedActiveInsightsUserId: string | null = null

export const useActiveInsights = (enabled: boolean): UseActiveInsightsResult => {
  const { language } = useLanguageContext()
  const { user } = useAuth()
  const userId = user?.id ?? null
  const platformCarriesAstrology = usePlatformFeature('astrology')
  const query = useQuery<ActiveInsightsPayload>({
    queryKey: ['insights', 'active', userId ?? 'none', language],
    enabled,
    queryFn: () => fetchActiveInsights(language),
  })

  useEffect(() => {
    if (!enabled || userId === null || confirmedActiveInsightsUserId === userId) {
      return
    }
    if (query.isLoading) {
      confirmedActiveInsightsUserId = userId
      return
    }
    if (query.isSuccess) {
      confirmedActiveInsightsUserId = userId
      void query.refetch()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, userId, query.isLoading, query.isSuccess])

  useEffect(() => {
    if (!enabled || !query.isSuccess || !query.data) return
    activeInsightsCache.write({
      items: itemsOf(query.data),
      roomSky: null,
      moonRecurrence: null,
      leaning: leaningOf(query.data),
    })
  }, [enabled, query.isSuccess, query.data])

  useEffect(() => {
    if (!enabled) return
    let dayKey = deviceCivilDayKey()
    const checkDayRollover = () => {
      const nextDayKey = deviceCivilDayKey()
      if (nextDayKey === dayKey) return
      dayKey = nextDayKey
      query.invalidate()
    }
    const intervalId = setInterval(checkDayRollover, DAY_KEY_CHECK_INTERVAL_MS)
    const sub = AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState === 'active') checkDayRollover()
    })
    return () => {
      clearInterval(intervalId)
      sub.remove()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, userId, language])

  const items = itemsOf(query.data)
  return {
    insights: platformCarriesAstrology ? items : items.filter((item) => !isAstrologyItem(item)),
    leaning: leaningOf(query.data),
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
  }
}
