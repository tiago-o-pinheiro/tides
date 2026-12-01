import { useCallback, useEffect, useState } from 'react'

export const useNatalSkyRoute = (hostOpen: boolean) => {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!hostOpen) setOpen(false)
  }, [hostOpen])

  const openSky = useCallback(() => setOpen(true), [])
  const closeSky = useCallback(() => setOpen(false), [])

  return { open, openSky, closeSky } as const
}
