import { useEffect } from 'react'
import {
  Easing,
  cancelAnimation,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import { duration, easing } from '@tides/styleguide'
import { useAmbientMotion } from '../../ambient-motion'
import { resumableBreathLoop } from '../../../hooks/resumable-breath-loop'

export const useDialLoadingGlow = (ready: boolean) => {
  const reducedMotion = useReducedMotion()
  const awake = useAmbientMotion()
  const pulse = useSharedValue(0)

  useEffect(() => {
    if (ready || reducedMotion) {
      cancelAnimation(pulse)
      pulse.value = withTiming(0, { duration: duration.gentle, easing: easing.gentle })
      return
    }
    if (!awake) {
      cancelAnimation(pulse)
      return
    }
    pulse.value = resumableBreathLoop({
      currentValue: pulse.value,
      from: 0,
      to: 0.55,
      duration: duration.breath,
      easing: Easing.inOut(Easing.sin),
    })
  }, [ready, reducedMotion, awake, pulse])

  return { pulse } as const
}
