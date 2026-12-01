import { createContext, type ReactNode } from 'react'
import { palettes, type ColorPalette, type ThemeScheme } from '@tides/styleguide'

export type ThemeValue = {
  colors: ColorPalette
  scheme: ThemeScheme
  isLight: boolean
}

const themeValueFor = (scheme: ThemeScheme): ThemeValue => ({
  colors: palettes[scheme],
  scheme,
  isLight: scheme === 'light',
})

const THEME_VALUES: Readonly<Record<ThemeScheme, ThemeValue>> = {
  dark: themeValueFor('dark'),
  light: themeValueFor('light'),
}

export const ThemeContext = createContext<ThemeValue>(THEME_VALUES.dark)

type ThemeProviderProps = {
  scheme: ThemeScheme
  children: ReactNode
}

export const ThemeProvider = ({ scheme, children }: ThemeProviderProps) => (
  <ThemeContext.Provider value={THEME_VALUES[scheme]}>{children}</ThemeContext.Provider>
)
