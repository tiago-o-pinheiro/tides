import { useEffect } from 'react'
import { ReduceMotion, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import { duration, easing } from '@tides/styleguide'
import { useReduceMotion } from '../../../hooks/use-reduce-motion'

export const useLabelInk = (active: boolean) => {
  const reduceMotion = useReduceMotion()
  const progress = useSharedValue(active ? 1 : 0)

  useEffect(() => {
    progress.value = withTiming(active ? 1 : 0, {
      duration: reduceMotion ? duration.fast : duration.tabLabelInk,
      easing: easing.gentle,
      reduceMotion: ReduceMotion.Never,
    })
  }, [active, reduceMotion, progress])

  const activeStyle = useAnimatedStyle(() => ({ opacity: progress.value }))
  const restingStyle = useAnimatedStyle(() => ({ opacity: 1 - progress.value }))

  return { activeStyle, restingStyle } as const
}
