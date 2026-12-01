import { useEffect, useState } from 'react'
import { AppState } from 'react-native'
import {
  clearCandidatePassword,
  readCandidatePassword,
} from '../lib/candidate-password-hold'

// The hold does not survive a backgrounding, so the screen that depends on it
// has to watch it leave rather than read it once and assume. Only 'background'
// counts: iOS reports 'inactive' for a notification pull-down or a call banner,
// and losing the hold to one of those would be a fallback nobody asked for.
export const useHeldCandidatePassword = (): string | null => {
  const [held, setHeld] = useState(() => readCandidatePassword())

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (next) => {
      if (next === 'background') {
        clearCandidatePassword()
        setHeld(null)
        return
      }
      setHeld(readCandidatePassword())
    })
    return () => {
      subscription.remove()
    }
  }, [])

  return held
}
