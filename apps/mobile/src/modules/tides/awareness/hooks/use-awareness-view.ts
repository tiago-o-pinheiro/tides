import { useEffect, useRef } from 'react'
import { getQueryData, invalidateQueries, useQuery, type QueryKey } from '@tides/react-kit'
import { type Models } from '@tides/models'
import { useAuth } from '../../../../core/services/auth'
import { fetchAwarenessView } from '../awareness.api'
import { localDateString } from '../../lib/local-date'

export const awarenessViewKey = (userId: string, localDay: string): QueryKey => [
  'awareness',
  'view',
  userId,
  localDay,
]

export const invalidateAwarenessViews = (): void => invalidateQueries(['awareness', 'view'])

type UseAwarenessViewOptions = {
  refreshOnMount?: boolean
}

type AwarenessViewState = {
  view: Models.AwarenessView | null
  localDay: string
}

export const useAwarenessView = ({
  refreshOnMount = true,
}: UseAwarenessViewOptions = {}): AwarenessViewState => {
  const { user } = useAuth()
  const userId = user?.id ?? null
  const localDay = localDateString(new Date())
  const key = awarenessViewKey(userId ?? 'none', localDay)
  const heldAtMount = useRef(getQueryData(key) !== undefined)

  const query = useQuery<Models.AwarenessView>({
    queryKey: key,
    enabled: userId !== null,
    queryFn: () => fetchAwarenessView(localDay),
  })
  const { refetch } = query

  useEffect(() => {
    if (!refreshOnMount || !heldAtMount.current || userId === null) return
    heldAtMount.current = false
    void refetch()
  }, [refreshOnMount, userId, refetch])

  return { view: query.data ?? null, localDay }
}
