import { useCallback, useEffect, useRef } from 'react'
import { type TextInput } from 'react-native'
import {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import { duration, easing } from '@tides/styleguide'
import { useTheme } from '@tides/ui/theme'

const FOCUS_DELAY_MS = 80

export const useEntryFlowNoteFocus = (active: boolean) => {
  const { colors } = useTheme()
  const noteRef = useRef<TextInput>(null)
  const focusProgress = useSharedValue(0)

  useEffect(() => {
    if (active) {
      const t = setTimeout(() => noteRef.current?.focus(), FOCUS_DELAY_MS)
      return () => clearTimeout(t)
    }
    return undefined
  }, [active])

  const underlineStyle = useAnimatedStyle(() => ({
    borderBottomColor: interpolateColor(
      focusProgress.value,
      [0, 1],
      [colors.material.hairlineCreamStrong, colors.sage.emph],
    ),
  }))

  const handleFocus = useCallback(() => {
    focusProgress.value = withTiming(1, {
      duration: duration.gentle,
      easing: easing.gentle,
    })
  }, [focusProgress])

  const handleBlur = useCallback(() => {
    focusProgress.value = withTiming(0, {
      duration: duration.background,
      easing: easing.gentle,
    })
  }, [focusProgress])

  return { noteRef, underlineStyle, handleFocus, handleBlur } as const
}
