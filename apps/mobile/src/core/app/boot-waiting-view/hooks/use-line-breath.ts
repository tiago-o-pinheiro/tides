import { useEffect } from 'react'
import {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated'
import { duration, easing } from '@tides/styleguide'
import { useReduceMotion } from '../../../../common/hooks/use-reduce-motion'

export const useLineBreath = (show: boolean) => {
  const reduceMotion = useReduceMotion()
  const opacity = useSharedValue(0)

  useEffect(() => {
    if (!show) return
    if (reduceMotion) {
      cancelAnimation(opacity)
      opacity.value = 1
      return
    }
    opacity.value = withSequence(
      withTiming(1, { duration: duration.gentle, easing: easing.silk }),
      withRepeat(
        withTiming(0.62, { duration: duration.breath, easing: Easing.inOut(Easing.sin) }),
        -1,
        true,
      ),
    )
    return () => cancelAnimation(opacity)
  }, [show, reduceMotion, opacity])

  return useAnimatedStyle(() => ({ opacity: opacity.value }))
}
