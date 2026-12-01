import { useMemo } from 'react'
import { useQuery } from '@tides/react-kit'
import { Models } from '@tides/models'
import { apiClient } from '../../../core/services/auth'
import { anniversaryTargetWindows } from '../anniversary'

const NO_CANDIDATES: readonly Models.MoodEntry[] = []

type AnniversaryWindowParams = Record<string, string>

export const anniversaryWindowParams = (now: Date): AnniversaryWindowParams => {
  const params: AnniversaryWindowParams = {}
  for (const window of anniversaryTargetWindows(now)) {
    params[`${window.period}From`] = window.from
    params[`${window.period}To`] = window.to
    params[`${window.period}Day`] = window.dayKey
  }
  return params
}

type UseAnniversaryCandidatesArgs = {
  userId: string | null
  dayKey: string
  now: Date
}

export const useAnniversaryCandidates = ({
  userId,
  dayKey,
  now,
}: UseAnniversaryCandidatesArgs): readonly Models.MoodEntry[] => {
  const params = useMemo(() => anniversaryWindowParams(now), [now])

  const query = useQuery<Models.MoodEntry[]>({
    queryKey: ['mood-entries', 'anniversary', userId ?? 'none', dayKey],
    enabled: userId !== null,
    queryFn: () =>
      apiClient.get<Models.MoodEntry[]>('/mood-entries/anniversaries', { params: { ...params, withCaptureHour: true } }),
  })

  return query.data ?? NO_CANDIDATES
}
