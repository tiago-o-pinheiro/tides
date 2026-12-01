import type { ThemeScheme } from '@tides/styleguide'

export const isThemeScheme = (value: unknown): value is ThemeScheme =>
  value === 'dark' || value === 'light'

export const keyboardAppearanceFor = (
  scheme: ThemeScheme,
  isPinned: boolean,
): ThemeScheme | undefined => (isPinned ? scheme : undefined)
