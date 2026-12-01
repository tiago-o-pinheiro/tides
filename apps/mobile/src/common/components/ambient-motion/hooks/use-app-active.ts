import { useSyncExternalStore } from 'react'
import { AppState } from 'react-native'

const listeners = new Set<() => void>()
let subscription: ReturnType<typeof AppState.addEventListener> | null = null

const ensureSubscribed = () => {
  if (subscription) return
  subscription = AppState.addEventListener('change', () => {
    listeners.forEach((listener) => listener())
  })
}

const subscribe = (listener: () => void) => {
  ensureSubscribed()
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
    if (listeners.size === 0) {
      subscription?.remove()
      subscription = null
    }
  }
}

const getSnapshot = () => AppState.currentState === 'active'

export const useAppActive = (): boolean => useSyncExternalStore(subscribe, getSnapshot)
