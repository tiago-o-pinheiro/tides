import { useEffect } from 'react'
import { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import { duration, easing, revealTranslateY } from '@tides/styleguide'
import { useReduceMotion } from '@tides/ui/hooks/use-reduce-motion'

export const useChipActionsReveal = () => {
  const reduceMotion = useReduceMotion()
  const progress = useSharedValue(0)

  useEffect(() => {
    progress.value = withTiming(1, { duration: duration.normal, easing: easing.gentle })
  }, [progress])

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ translateY: reduceMotion ? 0 : (1 - progress.value) * revealTranslateY }],
  }))

  return { animatedStyle } as const
}
