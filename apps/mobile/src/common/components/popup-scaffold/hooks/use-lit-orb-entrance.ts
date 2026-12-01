import { useEffect } from 'react'
import {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated'
import { delay, duration, easing, glow } from '@tides/styleguide'
import { useReduceMotion } from '../../../hooks/use-reduce-motion'

const ORB_SCALE_FROM = 0.94

export const useLitOrbEntrance = (lit: boolean) => {
  const reduceMotion = useReduceMotion()
  const arrival = useSharedValue(reduceMotion ? 1 : 0)
  const glowProgress = useSharedValue(reduceMotion && lit ? glow.modalRest : 0)

  useEffect(() => {
    if (!lit) return
    if (reduceMotion) {
      arrival.value = 1
      glowProgress.value = glow.modalRest
      return
    }
    arrival.value = withTiming(1, {
      duration: duration.breeze,
      easing: easing.gentle,
    })
    glowProgress.value = withDelay(
      delay.beat,
      withTiming(glow.modalRest, {
        duration: duration.breeze,
        easing: easing.gentle,
      }),
    )
  }, [lit, reduceMotion, arrival, glowProgress])

  const orbStyle = useAnimatedStyle(() => ({
    opacity: arrival.value,
    transform: [
      { scale: interpolate(arrival.value, [0, 1], [ORB_SCALE_FROM, 1]) },
    ],
  }))

  return { orbStyle, glowProgress } as const
}
