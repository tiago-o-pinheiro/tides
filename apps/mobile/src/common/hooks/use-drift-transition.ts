import { FadeIn, FadeOut, Keyframe } from 'react-native-reanimated'
import { duration, easing, revealTranslateY } from '@tides/styleguide'
import { riseEntering } from '../lib/rise-entering'
import { useReduceMotion } from './use-reduce-motion'

const driftOutKeyframe = new Keyframe({
  0: {
    opacity: 1,
    transform: [{ translateY: 0 }],
  },
  100: {
    opacity: 0,
    transform: [{ translateY: revealTranslateY }],
    easing: easing.exit,
  },
}).duration(duration.normal)

export const useDriftTransition = () => {
  const reduceMotion = useReduceMotion()

  const entering = reduceMotion
    ? FadeIn.duration(duration.normal).easing(easing.gentle)
    : riseEntering({ ms: duration.gentle, ease: easing.silk, delayMs: duration.normal, reduceMotion })

  const exiting = reduceMotion
    ? FadeOut.duration(duration.normal).easing(easing.gentle)
    : driftOutKeyframe

  return { entering, exiting } as const
}
