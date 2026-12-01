import { delay, duration, easing, stagger } from '@tides/styleguide'
import { riseEntering } from '../../../common/lib/rise-entering'

type EcosEnterChoreographyArgs = {
  reduceMotion: boolean
}

export const ecosEnterChoreography = ({ reduceMotion }: EcosEnterChoreographyArgs) => ({
  titleEntering: riseEntering({ ms: duration.breeze, ease: easing.silk, reduceMotion }),
  sectionEntering: (slot: number) =>
    riseEntering({
      ms: duration.gentle,
      delayMs: Math.min(delay.beat + slot * stagger.list, delay.settle),
      ease: easing.gentle,
      reduceMotion,
    }),
} as const)
