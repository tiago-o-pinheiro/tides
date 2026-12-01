import { useEffect, useState } from 'react'
import { type Models } from '@tides/models'
import { useQuery } from '@tides/react-kit'
import { useAuth } from '../../../../../core/services/auth'
import { weeklyHoroscopeCache } from '../../../../../core/services/cache'
import { useLanguage } from '../../../../language'
import { horoscopeQueryKey } from '../../../lib/horoscope-query-key'
import { currentLocalWeek, localWeekKey } from '../../../lib/local-week'
import { splitParagraphs } from '../../../lib/paragraphs'

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/

const weekKeyOf = (weekStart: string): string | null => {
  const parsed = new Date(DATE_ONLY.test(weekStart) ? `${weekStart}T12:00:00` : weekStart)
  return Number.isFinite(parsed.getTime()) ? localWeekKey(currentLocalWeek(parsed).weekStart) : null
}

const noFetch = (): Promise<Models.InsightItem | null> => Promise.resolve(null)

const useCachedCurrentWeekReading = (): Models.InsightItem | null => {
  const { user } = useAuth()
  const { language } = useLanguage()
  const userId = user?.id ?? 'none'
  const query = useQuery<Models.InsightItem | null>({
    queryKey: horoscopeQueryKey(userId, language),
    queryFn: noFetch,
    enabled: false,
  })
  const [, setHydrationVersion] = useState(0)

  useEffect(() => {
    let mounted = true
    void weeklyHoroscopeCache.whenHydrated().then(() => {
      if (mounted) setHydrationVersion((version) => version + 1)
    })
    return () => { mounted = false }
  }, [userId, language])

  const candidate = query.data !== undefined ? query.data : weeklyHoroscopeCache.read()
  const reading = candidate && candidate.locale === language ? candidate : null
  const weekStart = reading?.contextJson?.weekStart
  if (!reading || !weekStart) return null
  const readingWeek = weekKeyOf(weekStart)
  const thisWeek = localWeekKey(currentLocalWeek(new Date()).weekStart)
  return readingWeek === thisWeek && reading.title.trim().length > 0 ? reading : null
}

export const useCachedHoroscopeTitle = (): string | null => useCachedCurrentWeekReading()?.title ?? null

export const useCachedHoroscopeOpening = (): string | null => {
  const reading = useCachedCurrentWeekReading()
  if (reading === null || reading.body.trim().length === 0) return null
  return splitParagraphs(reading.body)[0] ?? null
}
