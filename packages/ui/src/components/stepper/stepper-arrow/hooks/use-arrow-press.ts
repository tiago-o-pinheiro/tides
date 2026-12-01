import { useCallback } from 'react'
import {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import { duration, easing, pressScale } from '@tides/styleguide'
import { useTheme } from '../../../../theme'

export const useArrowPress = () => {
  const { colors } = useTheme()
  const scale = useSharedValue(1)
  const pressed = useSharedValue(0)

  const containerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }))

  const glyphStyle = useAnimatedStyle(() => ({
    color: interpolateColor(
      pressed.value,
      [0, 1],
      [colors.text.tertiary, colors.text.primary],
    ),
  }))

  const settle = useCallback(
    (toScale: number, toPressed: number) => {
      scale.value = withTiming(toScale, {
        duration: duration.fast,
        easing: easing.gentle,
      })
      pressed.value = withTiming(toPressed, {
        duration: duration.fast,
        easing: easing.gentle,
      })
    },
    [scale, pressed],
  )

  const handlePressIn = useCallback(() => settle(pressScale.default, 1), [settle])
  const handlePressOut = useCallback(() => settle(1, 0), [settle])

  return { containerStyle, glyphStyle, handlePressIn, handlePressOut } as const
}
