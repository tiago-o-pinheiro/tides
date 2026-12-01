import { useEffect, useRef } from 'react'
import type { SharedValue } from 'react-native-reanimated'
import type { ThemeScheme } from '@tides/styleguide'

export const useSchemeSwitchReset = (scheme: ThemeScheme, scrollY: SharedValue<number>): boolean => {
  const mountedScheme = useRef(scheme)
  const hasSwitched = useRef(false)
  if (scheme !== mountedScheme.current) hasSwitched.current = true

  useEffect(() => {
    if (hasSwitched.current) scrollY.value = 0
  }, [scheme, scrollY])

  return hasSwitched.current
}
