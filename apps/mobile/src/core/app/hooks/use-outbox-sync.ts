import { useEffect } from 'react'
import { AppState } from 'react-native'
import { syncOutbox } from '../../services/outbox'

export const useOutboxSync = (): void => {
  useEffect(() => {
    void syncOutbox()
    const sub = AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState === 'active') void syncOutbox()
    })
    const interval = setInterval(() => {
      if (AppState.currentState === 'active') void syncOutbox()
    }, 60 * 1000)
    return () => {
      sub.remove()
      clearInterval(interval)
    }
  }, [])
}
