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

export const useSwitchSavingBreath = (saving: boolean, awake: boolean) => {
  const reduceMotion = useReduceMotion()
  const t = useSharedValue(0)

  useEffect(() => {
    if (!saving || reduceMotion || !awake) {
      cancelAnimation(t)
      t.value = 0
      return
    }
    t.value = resumableBreathLoop({
      currentValue: t.value,
      from: 0,
      to: 1,
      duration: duration.settingsToggleBreath,
      easing: Easing.inOut(Easing.sin),
    })
    return () => {
      cancelAnimation(t)
    }
  }, [saving, reduceMotion, awake, t])

  return useAnimatedStyle(() => {
    if (!saving || reduceMotion) {
      return { opacity: 1, transform: [{ scale: 1 }] }
    }
    return {
      opacity: 1 - t.value * 0.3,
      transform: [{ scale: 1 + t.value * 0.04 }],
    }
  }, [saving, reduceMotion])
}
