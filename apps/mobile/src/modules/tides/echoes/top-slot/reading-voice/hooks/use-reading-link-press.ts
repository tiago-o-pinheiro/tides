import { useCallback } from 'react'
import {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import { duration, easing } from '@tides/styleguide'
import { useTheme } from '@tides/ui/theme'

export const useReadingLinkPress = (reduceMotion: boolean) => {
  const { colors } = useTheme()
  const pressure = useSharedValue(0)

  const linkStyle = useAnimatedStyle(() => ({
    color: interpolateColor(
      pressure.value,
      [0, 1],
      [colors.text.secondary, colors.text.measure],
    ),
  }))

  const handlePressIn = useCallback(() => {
    pressure.value = reduceMotion
      ? 1
      : withTiming(1, { duration: duration.fast, easing: easing.gentle })
  }, [pressure, reduceMotion])

  const handlePressOut = useCallback(() => {
    pressure.value = reduceMotion
      ? 0
      : withTiming(0, { duration: duration.normal, easing: easing.gentle })
  }, [pressure, reduceMotion])

  return { linkStyle, handlePressIn, handlePressOut } as const
}
