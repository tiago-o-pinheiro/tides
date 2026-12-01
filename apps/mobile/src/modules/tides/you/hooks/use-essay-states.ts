import { useQuery } from '@tides/react-kit'
import { type Models } from '@tides/models'
import { usePlatformFeature } from '@tides/ui'
import { apiClient, useAuth } from '../../../../core/services/auth'
import { essayStatesKey, readCachedStates, writeEssayStates } from '../lib/essay-store'

const NO_STATES: readonly Models.EssayState[] = []

type EssayStatesView = {
  states: readonly Models.EssayState[]
  isResolved: boolean
}

export const useEssayStates = (): EssayStatesView => {
  const isOnThisPlatform = usePlatformFeature('essays')
  const { user } = useAuth()
  const userId = user?.id ?? null
  const enabled = isOnThisPlatform && userId !== null

  const query = useQuery<Models.EssayState[]>({
    queryKey: essayStatesKey(userId ?? 'none'),
    enabled,
    queryFn: async () => {
      const { states } = await apiClient.get<Models.GetEssayStatesResponse>('/essays/state')
      if (userId !== null) writeEssayStates(userId, states)
      return states
    },
  })

  if (!enabled) return { states: NO_STATES, isResolved: false }

  const cached = userId === null ? null : readCachedStates(userId)
  const states = query.data ?? cached
  return { states: states ?? NO_STATES, isResolved: states !== null }
}
