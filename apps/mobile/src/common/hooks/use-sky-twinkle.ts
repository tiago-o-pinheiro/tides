import { useEffect, useRef } from 'react'
import {
  Easing,
  cancelAnimation,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
} from 'react-native-reanimated'
import { useAmbientMotion } from '../components/ambient-motion'
import { resumableBreathLoop } from './resumable-breath-loop'

type Options = {
  durationMs: number
  delayMs: number
  baseOpacity: number
  reduceMotion: boolean
  floorRatio?: number
  restRatio?: number
  scaleRange?: readonly [number, number]
  driftX?: number
}

const DEFAULT_FLOOR_RATIO = 0.78
const DEFAULT_REST_RATIO = 1

export const useSkyTwinkle = ({
  durationMs,
  delayMs,
  baseOpacity,
  reduceMotion,
  floorRatio = DEFAULT_FLOOR_RATIO,
  restRatio = DEFAULT_REST_RATIO,
  scaleRange,
  driftX,
}: Options) => {
  const twinkle = useSharedValue(0)
  const awake = useAmbientMotion()
  const hasStartedRef = useRef(false)

  useEffect(() => {
    if (reduceMotion) return

    if (!awake) {
      cancelAnimation(twinkle)
      return
    }

    const loop = resumableBreathLoop({
      currentValue: twinkle.value,
      from: 0,
      to: 1,
      duration: durationMs / 2,
      easing: Easing.inOut(Easing.sin),
    })

    if (hasStartedRef.current) {
      twinkle.value = loop
    } else {
      hasStartedRef.current = true
      twinkle.value = withDelay(delayMs, loop)
    }

    return () => {
      cancelAnimation(twinkle)
    }
  }, [twinkle, durationMs, delayMs, reduceMotion, awake])

  const animatedStyle = useAnimatedStyle(() => {
    const hasTransform = Boolean(scaleRange) || driftX !== undefined

    if (reduceMotion) {
      const restOpacity = baseOpacity * restRatio
      if (!hasTransform) return { opacity: restOpacity }
      return { opacity: restOpacity, transform: [{ scale: 1 }] }
    }

    const opacity = interpolate(
      twinkle.value,
      [0, 1],
      [baseOpacity * floorRatio, baseOpacity],
    )
    if (!hasTransform) {
      return { opacity }
    }
    const transform = []
    if (driftX !== undefined) {
      transform.push({ translateX: interpolate(twinkle.value, [0, 1], [0, driftX]) })
    }
    if (scaleRange) {
      transform.push({ scale: interpolate(twinkle.value, [0, 1], [scaleRange[0], scaleRange[1]]) })
    }
    return { opacity, transform }
  })

  return { animatedStyle } as const
}
