import { useEffect } from 'react'
import { AppState } from 'react-native'
import { clearCandidatePassword } from '../lib/candidate-password-hold'

// Holding a plaintext password across a backgrounding to save the user one
// field is not a trade Tides makes.
export const useCandidatePasswordGuard = (): void => {
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (next) => {
      if (next === 'background') clearCandidatePassword()
    })
    return () => {
      subscription.remove()
      clearCandidatePassword()
    }
  }, [])
}
