import { FadeIn, FadeInDown } from 'react-native-reanimated'
import { duration, type easing, revealTranslateY } from '@tides/styleguide'

type RiseEnteringArgs = {
  ms: number
  delayMs?: number
  ease: (typeof easing)[keyof typeof easing]
  reduceMotion: boolean
}

export const riseEntering = ({ ms, delayMs = 0, ease, reduceMotion }: RiseEnteringArgs) => {
  if (reduceMotion) return FadeIn.duration(duration.normal)
  return FadeInDown.duration(ms)
    .delay(delayMs)
    .easing(ease)
    .withInitialValues({ opacity: 0, transform: [{ translateY: revealTranslateY }] })
}
