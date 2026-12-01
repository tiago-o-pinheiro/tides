import { type SharedValue, FadeIn, FadeOut, useAnimatedStyle } from 'react-native-reanimated'
import { duration, easing } from '@tides/styleguide'
import { useReduceMotion } from '../../../../../../common/hooks/use-reduce-motion'

export const useSurfaceFade = (openProgress: SharedValue<number>) => {
  const reduceMotion = useReduceMotion()
  const fadeStyle = useAnimatedStyle(() => ({ opacity: openProgress.value }))
  const entering = FadeIn.duration(reduceMotion ? duration.normal : duration.gentle).easing(easing.gentle)
  const phaseExiting = FadeOut.duration(duration.fast).easing(easing.gentle)
  return { fadeStyle, entering, phaseExiting } as const
}
