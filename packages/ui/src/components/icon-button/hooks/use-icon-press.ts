import { useCallback } from 'react'
import * as Haptics from 'expo-haptics'
import { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import { duration, easing, pressScale } from '@tides/styleguide'

export const useIconPress = (onPress: () => void) => {
  const scale = useSharedValue(1)

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }))

  const settleTo = useCallback(
    (value: number) => {
      scale.value = withTiming(value, {
        duration: duration.fast,
        easing: easing.gentle,
      })
    },
    [scale],
  )

  const handlePressIn = useCallback(() => settleTo(pressScale.default), [settleTo])
  const handlePressOut = useCallback(() => settleTo(1), [settleTo])
  const handlePress = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})
    onPress()
  }, [onPress])

  return { animatedStyle, handlePressIn, handlePressOut, handlePress } as const
}
