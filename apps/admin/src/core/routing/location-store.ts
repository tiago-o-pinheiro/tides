type Listener = () => void

const listeners = new Set<Listener>()

const notify = (): void => {
  listeners.forEach((listener) => listener())
}

export const locationStore = {
  pathname: (): string => window.location.pathname,
  subscribe: (listener: Listener): (() => void) => {
    listeners.add(listener)
    window.addEventListener('popstate', listener)
    return () => {
      listeners.delete(listener)
      window.removeEventListener('popstate', listener)
    }
  },
  push: (path: string): void => {
    if (path === window.location.pathname) return
    window.history.pushState(null, '', path)
    window.scrollTo(0, 0)
    notify()
  },
  replace: (path: string): void => {
    if (path === window.location.pathname) return
    window.history.replaceState(null, '', path)
    notify()
  },
}
