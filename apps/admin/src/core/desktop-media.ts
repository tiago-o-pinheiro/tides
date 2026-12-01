import { breakpoints } from '../theme'

const DESKTOP_QUERY = `(min-width: ${breakpoints.desktop}px)`

export const desktopMedia = {
  matches: (): boolean => window.matchMedia(DESKTOP_QUERY).matches,
  subscribe: (listener: () => void): (() => void) => {
    const list = window.matchMedia(DESKTOP_QUERY)
    list.addEventListener('change', listener)
    return () => list.removeEventListener('change', listener)
  },
}
