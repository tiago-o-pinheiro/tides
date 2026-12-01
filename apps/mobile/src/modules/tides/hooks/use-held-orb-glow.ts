import {
  useDerivedValue,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import { duration, easing } from '@tides/styleguide'
import { useReduceMotion } from '../../../common/hooks/use-reduce-motion'
import { LONG_PRESS_DELAY_MS } from './use-today-held'

const WARMTH_CEILING = 0.55

export const useHeldOrbGlow = () => {
  const reduceMotion = useReduceMotion()
  const pressGlow = useSharedValue(0)

  const warmTo = (value: number, ms: number) => {
    if (reduceMotion) return
    pressGlow.value = withTiming(value, { duration: ms, easing: easing.gentle })
  }

  const handlePressIn = () => warmTo(1, LONG_PRESS_DELAY_MS)
  const handlePressOut = () => warmTo(0, duration.background)

  const glowProgress = useDerivedValue(() => pressGlow.value * WARMTH_CEILING)

  return { glowProgress, handlePressIn, handlePressOut } as const
}
