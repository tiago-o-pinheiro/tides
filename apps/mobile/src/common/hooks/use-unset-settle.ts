import { useEffect } from 'react'
import {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import { duration, easing, opacity } from '@tides/styleguide'
import { useReduceMotion } from './use-reduce-motion'

export const useUnsetSettle = (isUnset: boolean, touched: boolean) => {
  const reduceMotion = useReduceMotion()
  const dim = useSharedValue(isUnset ? opacity.unset : opacity.set)

  useEffect(() => {
    if (!isUnset || !touched) return
    if (reduceMotion) {
      dim.value = opacity.set
      return
    }
    dim.value = withTiming(opacity.set, {
      duration: duration.gentle,
      easing: easing.gentle,
    })
  }, [isUnset, touched, reduceMotion, dim])

  return useAnimatedStyle(() => ({ opacity: dim.value }))
}
