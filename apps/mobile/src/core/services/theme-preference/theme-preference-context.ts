import { createContext, useContext } from 'react'
import type { ThemeScheme } from '@tides/styleguide'

export type ThemePreferenceValue = {
  scheme: ThemeScheme
  isPinned: boolean
  chooseScheme: (scheme: ThemeScheme) => void
}

export const ThemePreferenceContext = createContext<ThemePreferenceValue>({
  scheme: 'dark',
  isPinned: false,
  chooseScheme: () => {},
})

export const useThemePreference = () => useContext(ThemePreferenceContext)
