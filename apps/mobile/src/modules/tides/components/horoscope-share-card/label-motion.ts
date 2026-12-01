import { FadeIn, FadeOut } from 'react-native-reanimated'
import { duration, easing } from '@tides/styleguide'

export const resolveShareLabelMotion = (reduceMotion: boolean) => {
  if (reduceMotion) return {} as const
  return {
    entering: FadeIn.duration(duration.normal).easing(easing.gentle),
    exiting: FadeOut.duration(duration.normal).easing(easing.gentle),
  } as const
}
