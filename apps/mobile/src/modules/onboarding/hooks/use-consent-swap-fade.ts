import { useEffect, useRef } from 'react'
import { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import { duration, easing } from '@tides/styleguide'
import { useReduceMotion } from '../../../common/hooks/use-reduce-motion'


export const useConsentSwapFade = (active: boolean) => {
  const reduceMotion = useReduceMotion()
  const opacity = useSharedValue(active ? 1 : 0)
  const wasActive = useRef(active)

  useEffect(() => {
    if (active && !wasActive.current) {
      opacity.value = withTiming(1, {
        duration: reduceMotion ? duration.instant : duration.gentle,
        easing: easing.gentle,
      })
    }
    wasActive.current = active
  }, [active, reduceMotion, opacity])

  return useAnimatedStyle(() => ({ opacity: opacity.value }))
}
