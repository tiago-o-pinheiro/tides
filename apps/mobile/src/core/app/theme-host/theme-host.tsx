import { useMemo, type ReactNode } from 'react'
import { StatusBar } from 'react-native'
import { ThemeProvider } from '@tides/ui/theme'
import { ThemePreferenceContext } from '../../services/theme-preference'
import { usePinnedSystemScheme } from './hooks/use-pinned-system-scheme'
import { useThemeScheme } from './hooks/use-theme-scheme'

export const ThemeHost = ({ children }: { children: ReactNode }) => {
  const { scheme, isPinned, chooseScheme } = useThemeScheme()
  usePinnedSystemScheme(scheme, isPinned)
  const preference = useMemo(
    () => ({ scheme, isPinned, chooseScheme }),
    [scheme, isPinned, chooseScheme],
  )

  return (
    <ThemePreferenceContext.Provider value={preference}>
      <ThemeProvider scheme={scheme}>
        <StatusBar barStyle={scheme === 'light' ? 'dark-content' : 'light-content'} />
        {children}
      </ThemeProvider>
    </ThemePreferenceContext.Provider>
  )
}
