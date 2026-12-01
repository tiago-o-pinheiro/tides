import { duration, easing } from '@tides/styleguide'
import { riseEntering } from '../../lib/rise-entering'

export const legalNoticeProseEntering = (stepDelay: number, reduceMotion: boolean) =>
  riseEntering({ ms: duration.gentle, delayMs: stepDelay, ease: easing.gentle, reduceMotion })
