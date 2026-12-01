import { useEffect, useState } from 'react'
import { onAuthExpired } from './api'

export const useSessionExpired = (isAuthed: boolean): boolean => {
  const [expired, setExpired] = useState(false)

  useEffect(() => onAuthExpired(() => setExpired(true)), [])

  useEffect(() => {
    if (isAuthed) setExpired(false)
  }, [isAuthed])

  return expired
}
