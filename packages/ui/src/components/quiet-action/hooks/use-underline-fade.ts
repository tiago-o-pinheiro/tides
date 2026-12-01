import { useCallback } from 'react'
import { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import { duration, easing } from '@tides/styleguide'

export const useUnderlineFade = () => {
  const pressed = useSharedValue(0)

  const animatedStyle = useAnimatedStyle(() => ({ opacity: pressed.value }))

  const handlePressIn = useCallback(() => {
    pressed.value = withTiming(1, {
      duration: duration.normal,
      easing: easing.gentle,
    })
  }, [pressed])

  const handlePressOut = useCallback(() => {
    pressed.value = withTiming(0, {
      duration: duration.normal,
      easing: easing.gentle,
    })
  }, [pressed])

  return { animatedStyle, handlePressIn, handlePressOut } as const
}
