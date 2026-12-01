import { useEffect } from 'react'
import { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import { duration, easing, opacity } from '@tides/styleguide'
import { useReduceMotion } from './use-reduce-motion'

export const useDimSettle = (dimmed: boolean, unsetOpacity: number = opacity.unset) => {
  const reduceMotion = useReduceMotion()
  const target = dimmed ? unsetOpacity : opacity.set
  const dim = useSharedValue(target)

  useEffect(() => {
    dim.value = reduceMotion
      ? target
      : withTiming(target, { duration: duration.gentle, easing: easing.gentle })
  }, [target, reduceMotion, dim])

  return useAnimatedStyle(() => ({ opacity: dim.value }))
}
