import { useEffect } from 'react'
import {
  Easing,
  cancelAnimation,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
} from 'react-native-reanimated'
import { orbGeometry } from '@tides/styleguide'
import { useAmbientMotion } from '../../ambient-motion'
import { resumableBreathLoop } from '../../../hooks/resumable-breath-loop'

const GLOW_OPACITY_MIN = orbGeometry.breath.glowOpacity.min
const GLOW_OPACITY_MAX = orbGeometry.breath.glowOpacity.max
export const GLOW_OPACITY_STATIC = orbGeometry.breath.glowOpacityStatic

const GLOW_OPACITY_MIN_SLEEPING = orbGeometry.breath.glowOpacitySleeping.min
const GLOW_OPACITY_MAX_SLEEPING = orbGeometry.breath.glowOpacitySleeping.max

const DISC_BREATH_SCALE = orbGeometry.breath.discScale
const HOLD_BOOST = 0.4
const HOLD_GLOW_SCALE = 0.16
const BREATH_STILL = orbGeometry.breath.stillProgress

type Options = {
  isSleeping: boolean
  glowing: boolean
  glowProgress: { readonly value: number }
}

export const useOrbBreath = ({ isSleeping, glowing, glowProgress }: Options) => {
  const reducedMotion = useReducedMotion()
  const awake = useAmbientMotion()
  const breath = useSharedValue(reducedMotion ? BREATH_STILL : 0)

  useEffect(() => {
    if (reducedMotion) {
      cancelAnimation(breath)
      breath.value = BREATH_STILL
      return
    }
    if (!awake) {
      cancelAnimation(breath)
      return
    }
    breath.value = resumableBreathLoop({
      currentValue: breath.value,
      from: 0,
      to: 1,
      duration: orbGeometry.breath.halfCycleMs,
      easing: Easing.inOut(Easing.sin),
    })
    return () => {
      cancelAnimation(breath)
    }
  }, [breath, reducedMotion, awake])

  const discStyle = useAnimatedStyle(() => ({
    transform: [{ scale: reducedMotion ? 1 : 1 + breath.value * DISC_BREATH_SCALE }],
  }))

  const glowStyle = useAnimatedStyle(() => {
    if (reducedMotion) return { opacity: GLOW_OPACITY_STATIC }
    const min = isSleeping ? GLOW_OPACITY_MIN_SLEEPING : GLOW_OPACITY_MIN
    const max = isSleeping ? GLOW_OPACITY_MAX_SLEEPING : GLOW_OPACITY_MAX
    const holding = glowing ? glowProgress.value : 0
    return {
      opacity: interpolate(breath.value, [0, 1], [min, max]) + holding * HOLD_BOOST,
      transform: [{ scale: 1 + holding * HOLD_GLOW_SCALE }],
    }
  })

  return { discStyle, glowStyle } as const
}
