import { useCallback } from 'react'
import { type TextInputProps } from 'react-native'
import { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import { duration, easing } from '@tides/styleguide'

type Options = {
  onFocus?: TextInputProps['onFocus']
  onBlur?: TextInputProps['onBlur']
}

const RAMP = { duration: duration.normal, easing: easing.gentle } as const

export const useFocusHairline = ({ onFocus, onBlur }: Options) => {
  const focusAnim = useSharedValue(0)

  const focusStyle = useAnimatedStyle(() => ({ opacity: focusAnim.value }))

  const handleFocus = useCallback<NonNullable<TextInputProps['onFocus']>>(
    (e) => {
      focusAnim.value = withTiming(1, RAMP)
      onFocus?.(e)
    },
    [focusAnim, onFocus],
  )

  const handleBlur = useCallback<NonNullable<TextInputProps['onBlur']>>(
    (e) => {
      focusAnim.value = withTiming(0, RAMP)
      onBlur?.(e)
    },
    [focusAnim, onBlur],
  )

  return { focusStyle, handleFocus, handleBlur } as const
}
