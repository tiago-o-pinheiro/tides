import { useEffect } from 'react'
import { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import { duration, easing } from '@tides/styleguide'
import { useReduceMotion } from '../../../hooks/use-reduce-motion'

export const useNoticeFade = (fading: boolean) => {
  const reduceMotion = useReduceMotion()
  const presence = useSharedValue(1)

  useEffect(() => {
    presence.value = withTiming(fading ? 0 : 1, {
      duration: reduceMotion ? 0 : duration.background,
      easing: easing.gentle,
    })
  }, [fading, presence, reduceMotion])

  const animatedStyle = useAnimatedStyle(() => ({ opacity: presence.value }))

  return { animatedStyle } as const
}
