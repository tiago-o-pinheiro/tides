import { useMemo } from 'react'
import { type Models } from '@tides/models'
import { useAuth } from '../../../core/services/auth'
import { type TranslationKey } from '@tides/translations'
import { findAnniversary, type AnniversaryPeriod } from '../anniversary'
import { toDiaryDay, type DiaryViewDeps } from './diary-day-view'
import { type DiaryAnniversary } from './diary-rows'
import { weekdayShortKey } from './journey-date'
import { civilDateOfKey } from './diary-day-key'
import { localDayKey } from './journey-entry-view'
import { useAnniversaryCandidates } from './use-anniversary-candidates'

const EYEBROW_KEY: Record<AnniversaryPeriod, TranslationKey> = {
  week: 'journey.back.eyebrow.week',
  month: 'journey.back.eyebrow.month',
  year: 'journey.back.eyebrow.year',
}

export const mergeAnniversaryPool = (
  loaded: readonly Models.MoodEntry[],
  fetchedCandidates: readonly Models.MoodEntry[],
): readonly Models.MoodEntry[] => {
  if (fetchedCandidates.length === 0) return loaded
  const loadedIds = new Set(loaded.map((entry) => entry.id))
  const missing = fetchedCandidates.filter((entry) => !loadedIds.has(entry.id))
  return missing.length === 0 ? loaded : [...loaded, ...missing]
}

export const useDiaryAnniversary = (
  entries: readonly Models.MoodEntry[],
  deps: DiaryViewDeps,
): DiaryAnniversary | null => {
  const { user } = useAuth()
  const userId = user?.id ?? null
  const resurfacing = user?.resurfacingEnabled ?? true
  const { now, t } = deps
  const candidates = useAnniversaryCandidates({ userId: resurfacing ? userId : null, dayKey: localDayKey(now), now })

  return useMemo(() => {
    if (!resurfacing) return null
    const match = findAnniversary(mergeAnniversaryPool(entries, candidates), now)
    if (match === null || match.entry.safetyFlag === true) return null
    const persistedDayKey = match.entry.diaryCard?.localDayKey ?? null
    const captured =
      persistedDayKey === null ? new Date(match.entry.capturedAt) : civilDateOfKey(persistedDayKey)
    return {
      period: match.period,
      eyebrow: t(EYEBROW_KEY[match.period], {
        weekday: t(weekdayShortKey(captured.getDay())),
        day: String(captured.getDate()),
      }),
      day: toDiaryDay(match.entry, deps),
    }
  }, [resurfacing, entries, candidates, now, t, deps])
}
