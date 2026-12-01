import { useEffect } from 'react'
import { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import { duration, easing } from '@tides/styleguide'
import { useReduceMotion } from '../../../../../../common/hooks/use-reduce-motion'

type ReserveCollapseArgs = {
  reserving: boolean
  replacedByTitle: boolean
  lineHeight: number
  topGap: number
}

export const useReserveCollapse = ({ reserving, replacedByTitle, lineHeight, topGap }: ReserveCollapseArgs) => {
  const reduceMotion = useReduceMotion()
  const held = useSharedValue(reserving ? 1 : 0)

  useEffect(() => {
    if (reserving) {
      held.value = 1
      return
    }
    if (replacedByTitle || reduceMotion) {
      held.value = 0
      return
    }
    held.value = withTiming(0, { duration: duration.background, easing: easing.gentle })
  }, [reserving, replacedByTitle, reduceMotion, held])

  return useAnimatedStyle(() => ({
    height: lineHeight * held.value,
    marginTop: topGap * held.value,
  }))
}
