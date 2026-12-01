import { useEffect } from 'react'
import { Appearance } from 'react-native'
import type { ThemeScheme } from '@tides/styleguide'

export const usePinnedSystemScheme = (scheme: ThemeScheme, isPinned: boolean) => {
  useEffect(() => {
    if (!isPinned) return
    Appearance.setColorScheme(scheme)
  }, [scheme, isPinned])
}
