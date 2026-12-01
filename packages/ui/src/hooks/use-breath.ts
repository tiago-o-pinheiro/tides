import { useEffect } from 'react'
import {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated'
import { duration, easing, opacity } from '@tides/styleguide'
import { useReduceMotion } from './use-reduce-motion'

const BREATH = { duration: duration.breath, easing: easing.sweep }

export const useBreath = (active: boolean) => {
  const reduceMotion = useReduceMotion()
  const breathing = active && !reduceMotion
  const level = useSharedValue(1)

  useEffect(() => {
    if (!breathing) {
      cancelAnimation(level)
      level.value = 1
      return
    }
    level.value = opacity.wait.peak
    level.value = withRepeat(
      withSequence(withTiming(opacity.wait.floor, BREATH), withTiming(opacity.wait.peak, BREATH)),
      -1,
      false,
    )
    return () => cancelAnimation(level)
  }, [breathing, level])

  return useAnimatedStyle(() => ({ opacity: level.value }))
}
