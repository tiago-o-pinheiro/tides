import { useState } from 'react'

export const useClosingLatch = <T,>(value: T | null, open: boolean): T | null => {
  const [lastShown, setLastShown] = useState<T | null>(value)

  if (value !== null && value !== lastShown) setLastShown(value)
  if (open && value === null && lastShown !== null) setLastShown(null)

  return open ? value : (value ?? lastShown)
}
