import { FadeIn } from 'react-native-reanimated'
import { duration, easing } from '@tides/styleguide'
import { riseEntering } from '../../../lib/rise-entering'
import { HAZE_LINE_ENTER_DELAY_MS } from '../hooks/use-decline-haze'

export const declineHazeEntering = (reduceMotion: boolean) =>
  reduceMotion
    ? FadeIn.duration(duration.normal).delay(HAZE_LINE_ENTER_DELAY_MS)
    : riseEntering({ ms: duration.gentle, delayMs: HAZE_LINE_ENTER_DELAY_MS, ease: easing.gentle, reduceMotion })
