import { useCallback } from 'react'

const seenInSession = new Set<string>()

type UseArrivalOnceResult = {
  shouldFade: boolean
  markSeen: () => void
}

export const useArrivalOnce = (
  insightId: string,
): UseArrivalOnceResult => {
  const shouldFade = !seenInSession.has(insightId)

  const markSeen = useCallback((): void => {
    seenInSession.add(insightId)
  }, [insightId])

  return { shouldFade, markSeen }
}
