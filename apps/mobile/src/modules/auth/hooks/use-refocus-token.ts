import { useEffect, useRef, useState } from 'react'

// Null until the step becomes active a second time, so a first mount is not
// mistaken for a return.
export const useRefocusToken = (isActive: boolean): number | null => {
  const wasActive = useRef(isActive)
  const [token, setToken] = useState<number | null>(null)

  useEffect(() => {
    if (isActive && !wasActive.current) setToken(Date.now())
    wasActive.current = isActive
  }, [isActive])

  return token
}
