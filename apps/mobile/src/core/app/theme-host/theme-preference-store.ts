import { File, Paths } from 'expo-file-system'
import type { ThemeScheme } from '@tides/styleguide'
import { isThemeScheme } from '../../services/theme-preference'

export const THEME_PREFERENCE_FILE_NAME = 'tides-theme-preference'

export type InitialTheme = {
  scheme: ThemeScheme
  isPinned: boolean
}

const themePreferenceFile = () => new File(Paths.document, THEME_PREFERENCE_FILE_NAME)

export const readThemePreference = (): ThemeScheme | null => {
  try {
    const file = themePreferenceFile()
    if (!file.exists) return null
    const stored = file.textSync().trim()
    return isThemeScheme(stored) ? stored : null
  } catch {
    return null
  }
}

export const writeThemePreference = (scheme: ThemeScheme): void => {
  const file = themePreferenceFile()
  if (!file.exists) file.create()
  file.write(scheme)
}

export const resolveInitialTheme = (): InitialTheme => {
  const stored = readThemePreference()
  if (stored) return { scheme: stored, isPinned: true }
  if (process.env.EXPO_PUBLIC_TIDES_THEME === 'light') return { scheme: 'light', isPinned: true }
  return { scheme: 'dark', isPinned: false }
}
