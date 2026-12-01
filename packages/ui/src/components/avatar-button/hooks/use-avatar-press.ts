import { useEffect } from 'react'
import { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import { duration, easing, pressScale } from '@tides/styleguide'
import { useReduceMotion } from '../../../hooks/use-reduce-motion'

export const useAvatarPress = () => {
  const reduceMotion = useReduceMotion()
  const scale = useSharedValue(1)
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }))

  useEffect(() => {
    if (reduceMotion) scale.value = 1
  }, [reduceMotion, scale])

  const handlePressIn = () => {
    if (reduceMotion) return
    scale.value = withTiming(pressScale.subtle, { duration: duration.fast, easing: easing.gentle })
  }

  const handlePressOut = () => {
    scale.value = reduceMotion
      ? 1
      : withTiming(1, { duration: duration.fast, easing: easing.gentle })
  }

  return { animatedStyle, handlePressIn, handlePressOut } as const
}
