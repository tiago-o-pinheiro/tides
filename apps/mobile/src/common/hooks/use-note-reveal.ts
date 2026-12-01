import { FadeIn, FadeOut } from 'react-native-reanimated'
import { duration, easing, revealTranslateY } from '@tides/styleguide'
import { useReduceMotion } from './use-reduce-motion'

export const useNoteReveal = () => {
  const reduceMotion = useReduceMotion()

  const entering = reduceMotion
    ? FadeIn.duration(duration.normal).easing(easing.gentle)
    : FadeIn.duration(duration.gentle)
        .easing(easing.gentle)
        .withInitialValues({ transform: [{ translateY: revealTranslateY }] })

  const exiting = FadeOut.duration(duration.normal).easing(easing.gentle)

  return { entering, exiting } as const
}
