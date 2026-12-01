import { FadeIn, FadeOut } from 'react-native-reanimated'
import { duration, easing } from '@tides/styleguide'
import { useReduceMotion } from '../../../../common/hooks/use-reduce-motion'

export const useBoxCrossfade = () => {
  const reduceMotion = useReduceMotion()
  if (reduceMotion) return {}
  return {
    entering: FadeIn.duration(duration.normal).easing(easing.gentle),
    exiting: FadeOut.duration(duration.fast).easing(easing.gentle),
  }
}
