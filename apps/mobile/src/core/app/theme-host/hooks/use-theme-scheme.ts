import { useCallback, useState } from 'react'
import type { ThemeScheme } from '@tides/styleguide'
import {
  resolveInitialTheme,
  writeThemePreference,
  type InitialTheme,
} from '../theme-preference-store'

export const useThemeScheme = () => {
  const [theme, setTheme] = useState<InitialTheme>(resolveInitialTheme)

  const chooseScheme = useCallback((scheme: ThemeScheme) => {
    try {
      writeThemePreference(scheme)
    } catch {
      // The session still honours the choice; it only fails to outlive a restart.
    }
    setTheme({ scheme, isPinned: true })
  }, [])

  return { scheme: theme.scheme, isPinned: theme.isPinned, chooseScheme } as const
}
