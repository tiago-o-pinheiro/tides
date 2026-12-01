import { duration, easing } from '@tides/styleguide'
import { riseEntering } from '../../../../common/lib/rise-entering'

export const topSlotRiseEntering = () =>
  riseEntering({ ms: duration.gentle, delayMs: duration.normal, ease: easing.silk, reduceMotion: false })
