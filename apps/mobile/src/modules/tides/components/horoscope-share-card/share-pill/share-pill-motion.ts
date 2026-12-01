import { FadeOut } from 'react-native-reanimated'
import { duration, easing } from '@tides/styleguide'
import { riseEntering } from '../../../../../common/lib/rise-entering'

export const sharePillMotion = () =>
  ({
    entering: riseEntering({ ms: duration.background, ease: easing.silk, reduceMotion: false }),
    exiting: FadeOut.duration(duration.fast).easing(easing.exit),
  }) as const
