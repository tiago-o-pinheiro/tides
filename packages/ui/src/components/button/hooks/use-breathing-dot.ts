import { useEffect } from 'react'
import {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated'
import { duration } from '@tides/styleguide'
import { resumableBreathLoop } from '../../../animation/resumable-breath-loop'
import { useReduceMotion } from '../../../hooks/use-reduce-motion'

const FROZEN_DOT_OPACITY = 0.62

export const useBreathingDot = () => {
  const reduceMotion = useReduceMotion()
  const t = useSharedValue(0)

  useEffect(() => {
    if (reduceMotion) {
      cancelAnimation(t)
      t.value = 0
      return
    }
    t.value = resumableBreathLoop({
      currentValue: t.value,
      from: 0,
      to: 1,
      duration: duration.breathDot,
      easing: Easing.inOut(Easing.sin),
    })
    return () => {
      cancelAnimation(t)
    }
  }, [t, reduceMotion])

  return useAnimatedStyle(() => {
    if (reduceMotion) {
      return { opacity: FROZEN_DOT_OPACITY, transform: [{ scale: 1 }] }
    }
    return {
      opacity: 0.35 + t.value * 0.65,
      transform: [{ scale: 0.85 + t.value * 0.15 }],
    }
  }, [reduceMotion])
}
