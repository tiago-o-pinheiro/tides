import { useEffect, useState } from 'react'
import { ENTRANCE_WINDOW_MS } from '../lib/diary-entering'

export const useEntranceWindow = (ready: boolean): boolean => {
  const [open, setOpen] = useState(true)

  useEffect(() => {
    if (!ready) return undefined
    const closing = setTimeout(() => setOpen(false), ENTRANCE_WINDOW_MS)
    return () => clearTimeout(closing)
  }, [ready])

  return open
}
