import { AppState } from 'react-native'
import { type ForegroundPort } from './cloud-engine'

export const createAppStateForeground = (): ForegroundPort => ({
  isActive: () => AppState.currentState === 'active',
  waitUntilActive: (timeoutMs) => {
    let finish: (active: boolean) => void = () => {}
    const done = new Promise<boolean>((resolve) => {
      const subscription = AppState.addEventListener('change', (next) => {
        if (next === 'active') finish(true)
      })
      const timer = setTimeout(() => finish(false), timeoutMs)
      finish = (active) => {
        clearTimeout(timer)
        subscription.remove()
        resolve(active)
      }
    })
    return { done, abort: () => finish(false) }
  },
})
