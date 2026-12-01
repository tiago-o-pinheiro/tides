import { useCallback, useEffect, useState } from 'react'

export const useAwarenessReviewRoute = (hostOpen: boolean) => {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!hostOpen) setOpen(false)
  }, [hostOpen])

  const openReview = useCallback(() => setOpen(true), [])
  const closeReview = useCallback(() => setOpen(false), [])

  return { open, openReview, closeReview } as const
}
