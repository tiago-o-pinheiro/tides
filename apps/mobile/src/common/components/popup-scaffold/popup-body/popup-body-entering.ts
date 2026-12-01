import { delay, duration, easing } from '@tides/styleguide'
import { riseEntering } from '../../../lib/rise-entering'

export const popupBodyIdentityEntering = (reduceMotion: boolean) =>
  riseEntering({ ms: duration.gentle, delayMs: delay.beat, ease: easing.gentle, reduceMotion })

export const popupBodyProseEntering = (reduceMotion: boolean) =>
  riseEntering({ ms: duration.gentle, delayMs: delay.step, ease: easing.gentle, reduceMotion })
