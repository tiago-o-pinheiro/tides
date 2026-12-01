import { useMemo } from 'react'
import { type Models } from '@tides/models'
import { usePlatformFeature } from '@tides/ui/hooks/use-platform-feature'
import { useAuth } from '../../../core/services/auth'
import { dreamJournalOn } from '../lib/dream-journal-on'
import { dayKeyOfDate, dayKeyOfInstant } from './diary-day-key'
import { type DiaryViewDeps } from './diary-day-view'
import { toDoorNight, toDreamNight, type DiaryNight } from './diary-night-view'
import { useJourneyDreams } from './use-journey-dreams'
import { useTodayDream } from './use-today-dream'

type UseDiaryNightsArgs = {
  entries: readonly Models.MoodEntry[]
  diaryHasNextPage: boolean
  ready: boolean
  deps: DiaryViewDeps
}

export const useDiaryNights = ({ entries, diaryHasNextPage, ready, deps }: UseDiaryNightsArgs) => {
  const { user } = useAuth()
  const userId = user?.id ?? null
  const carriesDreams = usePlatformFeature('dreams')
  const dreamsOn = dreamJournalOn(user, carriesDreams)
  const oldest = entries[entries.length - 1]
  const oldestShownDayKey =
    diaryHasNextPage && oldest !== undefined ? dayKeyOfInstant(oldest.capturedAt) : null
  const { dreams, hasMore, loadMore } = useJourneyDreams({
    userId,
    enabled: carriesDreams,
    fetchEnabled: dreamsOn,
    oldestShownDayKey,
    ready,
  })
  const todayDream = useTodayDream(dreamsOn)
  const { t, localisedMoodWords, moodFallback, now } = deps

  const nights = useMemo<DiaryNight[]>(() => {
    const todayKey = dayKeyOfDate(now)
    const nightDeps = { t, localisedMoodWords, moodFallback, todayKey, now }
    const shown = dreams
      .filter((dream) => oldestShownDayKey === null || dream.localDayKey >= oldestShownDayKey)
      .map((dream) => toDreamNight(dream, nightDeps))
    const todayHasDream =
      todayDream !== null || dreams.some((dream) => dream.localDayKey === todayKey)
    return dreamsOn && !todayHasDream ? [...shown, toDoorNight(todayKey, nightDeps)] : shown
  }, [dreams, todayDream, dreamsOn, oldestShownDayKey, now, t, localisedMoodWords, moodFallback])

  return { nights, hasMoreDreams: hasMore, loadMoreDreams: loadMore } as const
}
