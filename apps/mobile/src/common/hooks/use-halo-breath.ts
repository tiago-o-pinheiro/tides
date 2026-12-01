import { useEffect } from 'react'
import {
  Easing,
  cancelAnimation,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
} from 'react-native-reanimated'
import { duration } from '@tides/styleguide'
import { useAmbientMotion } from '../components/ambient-motion'
import { resumableBreathLoop } from './resumable-breath-loop'

const HALO_OPACITY_MIN = 0.2
const HALO_OPACITY_MAX = 0.5
const HALO_OPACITY_STATIC = (HALO_OPACITY_MIN + HALO_OPACITY_MAX) / 2

export const useHaloBreath = () => {
  const reducedMotion = useReducedMotion()
  const awake = useAmbientMotion()
  const breath = useSharedValue(reducedMotion ? 0.5 : 0)

  useEffect(() => {
    if (reducedMotion) return
    if (!awake) {
      cancelAnimation(breath)
      return
    }
    breath.value = resumableBreathLoop({
      currentValue: breath.value,
      from: 0,
      to: 1,
      duration: duration.breath,
      easing: Easing.inOut(Easing.sin),
    })
    return () => {
      cancelAnimation(breath)
    }
  }, [breath, reducedMotion, awake])

  const haloStyle = useAnimatedStyle(() => ({
    opacity: reducedMotion
      ? HALO_OPACITY_STATIC
      : interpolate(
          breath.value,
          [0, 1],
          [HALO_OPACITY_MIN, HALO_OPACITY_MAX],
        ),
  }))

  return { haloStyle } as const
}
