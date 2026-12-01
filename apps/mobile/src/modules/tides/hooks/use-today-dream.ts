import { useQuery } from '@tides/react-kit'
import { type Models } from '@tides/models'
import { apiClient, authStore, useAuth } from '../../../core/services/auth'
import { dreamOnDay, rememberDreams, todayDreamKey } from './dream-list-cache'
import { getLocalDayRange, localDayKeyOf } from './use-local-day-range'

export const fetchDreamOn = async (dayKey: string): Promise<Models.DreamEntry | null> => {
  const session = authStore.getSessionSignal()
  if (session.aborted) return null
  const dreams = await apiClient.get<Models.DreamEntry[]>('/dreams', {
    params: { from: dayKey, to: dayKey },
  })
  if (session.aborted) return null
  rememberDreams(dreams)
  return dreamOnDay(dayKey)
}

export const useTodayDream = (enabled: boolean): Models.DreamEntry | null => {
  const { user } = useAuth()
  const userId = user?.id ?? null
  const dayKey = localDayKeyOf(getLocalDayRange())
  const query = useQuery<Models.DreamEntry | null>({
    queryKey: userId ? todayDreamKey(userId, dayKey) : ['dreams', 'none', 'day', dayKey],
    queryFn: () => fetchDreamOn(dayKey),
    enabled: enabled && userId !== null,
  })
  if (!enabled || userId === null) return null
  return query.data !== undefined ? query.data : dreamOnDay(dayKey)
}
