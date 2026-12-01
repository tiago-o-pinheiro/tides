import { useCallback } from 'react'
import {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import { duration, easing } from '@tides/styleguide'

const PRESSED_OPACITY = 0.7

export const usePressFade = () => {
  const opacity = useSharedValue(1)

  const contentStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }))

  const handlePressIn = useCallback(() => {
    opacity.value = withTiming(PRESSED_OPACITY, {
      duration: duration.fast,
      easing: easing.gentle,
    })
  }, [opacity])

  const handlePressOut = useCallback(() => {
    opacity.value = withTiming(1, {
      duration: duration.fast,
      easing: easing.gentle,
    })
  }, [opacity])

  return { contentStyle, handlePressIn, handlePressOut } as const
}
