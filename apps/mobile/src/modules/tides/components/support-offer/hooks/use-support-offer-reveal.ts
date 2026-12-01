import { FadeIn, FadeOut } from 'react-native-reanimated'
import { delay, duration, easing, revealTranslateY } from '@tides/styleguide'
import { useReduceMotion } from '../../../../../common/hooks/use-reduce-motion'

export const useSupportOfferReveal = () => {
  const reduceMotion = useReduceMotion()

  if (reduceMotion) {
    return {
      entering: FadeIn.duration(duration.normal),
      exiting: FadeOut.duration(duration.normal),
    } as const
  }

  return {
    entering: FadeIn.delay(delay.ambient)
      .duration(duration.breeze)
      .easing(easing.gentle)
      .withInitialValues({ transform: [{ translateY: revealTranslateY }] }),
    exiting: FadeOut.duration(duration.background).easing(easing.exit),
  } as const
}
