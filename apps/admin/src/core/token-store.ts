const STORAGE_KEY = 'tides.admin.token'

type Listener = (token: string | null) => void

const listeners = new Set<Listener>()

export const tokenStore = {
  get: (): string | null => {
    try {
      return localStorage.getItem(STORAGE_KEY)
    } catch {
      return null
    }
  },
  set: (token: string): void => {
    try {
      localStorage.setItem(STORAGE_KEY, token)
    } catch {
    }
    listeners.forEach((listener) => listener(token))
  },
  clear: (): void => {
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
    }
    listeners.forEach((listener) => listener(null))
  },
  subscribe: (listener: Listener): (() => void) => {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
}
