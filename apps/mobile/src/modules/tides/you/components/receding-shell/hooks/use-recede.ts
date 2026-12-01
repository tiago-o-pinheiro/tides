import { useEffect } from 'react'
import {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import { duration, easing, recede } from '@tides/styleguide'
import { useReduceMotion } from '../../../../../../common/hooks/use-reduce-motion'

type UseRecedeOptions = {
  dimOpacity?: boolean | undefined
}

export const useRecede = (receded: boolean, options?: UseRecedeOptions) => {
  const dimOpacity = options?.dimOpacity ?? true
  const reduceMotion = useReduceMotion()
  const progress = useSharedValue(receded ? 1 : 0)

  useEffect(() => {
    progress.value = withTiming(receded ? 1 : 0, {
      duration: reduceMotion
        ? receded
          ? duration.slow
          : duration.normal
        : duration.gentle,
      easing: receded ? easing.exit : easing.silk,
    })
  }, [receded, reduceMotion, progress])

  return useAnimatedStyle(() => {
    const opacity = dimOpacity ? 1 - progress.value * (1 - recede.opacity) : 1
    if (reduceMotion) {
      return { opacity }
    }
    return {
      opacity,
      transform: [{ scale: 1 - progress.value * (1 - recede.scale) }],
    }
  })
}
