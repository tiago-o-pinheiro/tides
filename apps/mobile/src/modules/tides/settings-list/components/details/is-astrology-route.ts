import type { SettingsDetailRoute } from '../../tree/settings-sections.types'

export const isAstrologyRoute = (route: SettingsDetailRoute): boolean => {
  switch (route.kind) {
    case 'astrology-toggle':
    case 'birth-date':
    case 'birth-time':
    case 'birth-place':
    case 'birth-remove':
      return true
    case 'trigger':
      return route.id === 'moonSign'
    default:
      return false
  }
}
