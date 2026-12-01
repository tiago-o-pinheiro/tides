import { useCallback } from 'react'
import { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import { duration, easing } from '@tides/styleguide'
import { useReduceMotion } from './use-reduce-motion'

export const usePressWash = () => {
  const reduceMotion = useReduceMotion()
  const wash = useSharedValue(0)

  const washStyle = useAnimatedStyle(() => ({ opacity: wash.value }))

  const handlePressIn = useCallback(() => {
    wash.value = reduceMotion
      ? 1
      : withTiming(1, { duration: duration.gentle, easing: easing.gentle })
  }, [reduceMotion, wash])

  const handlePressOut = useCallback(() => {
    wash.value = reduceMotion
      ? 0
      : withTiming(0, { duration: duration.background, easing: easing.gentle })
  }, [reduceMotion, wash])

  return { washStyle, handlePressIn, handlePressOut } as const
}
