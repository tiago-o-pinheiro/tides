import { useEffect } from 'react'
import { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import { duration, easing } from '@tides/styleguide'
import { useReduceMotion } from '../../../../../../common/hooks/use-reduce-motion'

export const useKeptDot = (isKept: boolean) => {
  const reduceMotion = useReduceMotion()
  const presence = useSharedValue(isKept ? 1 : 0)

  useEffect(() => {
    const target = isKept ? 1 : 0
    presence.value = reduceMotion
      ? target
      : withTiming(target, { duration: duration.gentle, easing: easing.gentle })
  }, [isKept, presence, reduceMotion])

  const dotStyle = useAnimatedStyle(() => ({ opacity: presence.value }))

  return { dotStyle } as const
}
