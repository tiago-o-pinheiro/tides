import { useQuery } from '@tides/react-kit'
import { type Models } from '@tides/models'
import { usePlatformFeature } from '@tides/ui'
import { apiClient, useAuth } from '../../../../core/services/auth'
import { useLanguage } from '../../../language'
import { essayCatalogKey, readCachedCatalog, writeCatalog } from '../lib/essay-store'

const NO_ESSAYS: readonly Models.Essay[] = []

type EssaysView = {
  essays: readonly Models.Essay[]
  isResolved: boolean
}

export const useEssays = (): EssaysView => {
  const isOnThisPlatform = usePlatformFeature('essays')
  const { user } = useAuth()
  const { language } = useLanguage()
  const userId = user?.id ?? null
  const enabled = isOnThisPlatform && userId !== null

  const query = useQuery<Models.Essay[]>({
    queryKey: essayCatalogKey(userId ?? 'none', language),
    enabled,
    queryFn: async () => {
      const { essays } = await apiClient.get<Models.GetEssaysResponse>('/essays', {
        params: { locale: language },
      })
      if (userId !== null) writeCatalog(userId, language, essays)
      return essays
    },
  })

  if (!enabled) return { essays: NO_ESSAYS, isResolved: false }

  const cached = userId === null ? null : readCachedCatalog(userId, language)
  const essays = query.isSuccess && query.data !== undefined ? query.data : cached
  return { essays: essays ?? NO_ESSAYS, isResolved: essays !== null }
}
