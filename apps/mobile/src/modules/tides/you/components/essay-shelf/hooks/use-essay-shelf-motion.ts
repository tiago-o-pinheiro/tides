import { FadeIn, FadeOut, LinearTransition } from 'react-native-reanimated'
import { duration, easing } from '@tides/styleguide'
import { useReduceMotion } from '../../../../../../common/hooks/use-reduce-motion'

const gentleIn = () => FadeIn.duration(duration.gentle).easing(easing.gentle)

export const useEssayShelfMotion = () => {
  const reduceMotion = useReduceMotion()

  if (reduceMotion) return { plate: {}, line: {}, kept: {} } as const

  return {
    plate: {
      entering: gentleIn(),
      exiting: FadeOut.duration(duration.gentle).easing(easing.gentle),
    },
    line: {
      entering: gentleIn(),
      exiting: FadeOut.duration(duration.background).easing(easing.gentle),
    },
    kept: {
      entering: gentleIn(),
      layout: LinearTransition.duration(duration.slow).easing(easing.gentle),
    },
  } as const
}
