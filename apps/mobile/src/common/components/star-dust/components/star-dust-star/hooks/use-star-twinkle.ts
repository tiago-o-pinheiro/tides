import { useReducedMotion } from 'react-native-reanimated'
import { useSkyTwinkle } from '../../../../../hooks/use-sky-twinkle'

type Options = {
  durationMs: number
  delayMs: number
  baseOpacity: number
  referenceOpacity: number
}

const OPACITY_MIN = 0.18
const OPACITY_MAX = 0.55
const SCALE_RANGE = [0.85, 1.1] as const

const FLOOR_RATIO = OPACITY_MIN / OPACITY_MAX
const REST_RATIO = (FLOOR_RATIO + 1) / 2

export const useStarTwinkle = ({
  durationMs,
  delayMs,
  baseOpacity,
  referenceOpacity,
}: Options) => {
  const reduceMotion = useReducedMotion()
  const brightnessFactor = baseOpacity / referenceOpacity

  return useSkyTwinkle({
    durationMs,
    delayMs,
    baseOpacity: OPACITY_MAX * brightnessFactor,
    reduceMotion,
    floorRatio: FLOOR_RATIO,
    restRatio: REST_RATIO,
    scaleRange: SCALE_RANGE,
  })
}
