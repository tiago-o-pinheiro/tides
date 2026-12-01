import { useQuery } from '@tides/react-kit'
import { type Models } from '@tides/models'
import { usePlatformFeature } from '@tides/ui/hooks/use-platform-feature'
import { useAuth } from '../../../../../../core/services/auth'
import { journeyCache } from '../../../../../../core/services/cache'
import { readJourneyList } from '../../../../hooks/journey-list-cache'
import { dreamOnDay, isPendingDreamId, todayDreamKey } from '../../../../hooks/dream-list-cache'
import { fetchDreamOn } from '../../../../hooks/use-today-dream'
import { dreamJournalOn } from '../../../../lib/dream-journal-on'

export const useNightBefore = (entry: Models.MoodEntry): Models.DreamEntry | null => {
  const { user } = useAuth()
  const userId = user?.id ?? null
  const dayKey =
    entry.diaryCard?.localDayKey ??
    readJourneyList().find((row) => row.id === entry.id)?.diaryCard?.localDayKey ??
    journeyCache.read()?.find((row) => row.id === entry.id)?.diaryCard?.localDayKey ??
    null
  const enabled = dreamJournalOn(user, usePlatformFeature('dreams')) && userId !== null && dayKey !== null
  const query = useQuery<Models.DreamEntry | null>({
    queryKey: userId ? todayDreamKey(userId, dayKey ?? 'none') : ['dreams', 'none', 'day', dayKey ?? 'none'],
    queryFn: () => dayKey === null ? Promise.resolve(null) : fetchDreamOn(dayKey),
    enabled,
  })
  if (!enabled || dayKey === null) return null
  const dream = query.data !== undefined ? query.data : dreamOnDay(dayKey)
  return dream !== null && !isPendingDreamId(dream.id) ? dream : null
}
