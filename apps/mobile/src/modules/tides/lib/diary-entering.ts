import { FadeIn } from 'react-native-reanimated'
import { delay, duration, easing, stagger } from '@tides/styleguide'
import { riseEntering } from '../../../common/lib/rise-entering'

export const FIRST_VIEWPORT_ROWS = 8

export const ENTRANCE_WINDOW_MS = delay.beat + FIRST_VIEWPORT_ROWS * stagger.list + duration.gentle

export const diaryHeadingEntering = (reduceMotion: boolean) =>
  riseEntering({ ms: duration.breeze, ease: easing.silk, reduceMotion })

export const diaryFadeEntering = (reduceMotion: boolean) =>
  reduceMotion ? FadeIn.duration(duration.normal) : FadeIn.duration(duration.gentle).easing(easing.gentle)

export const diaryEmptyEntering = (reduceMotion: boolean) =>
  reduceMotion
    ? FadeIn.duration(duration.normal)
    : FadeIn.duration(duration.gentle).delay(delay.beat).easing(easing.gentle)

type DiaryRowEnteringArgs = {
  index: number
  entranceOpen: boolean
  reduceMotion: boolean
}

export const diaryRowEntering = ({ index, entranceOpen, reduceMotion }: DiaryRowEnteringArgs) => {
  if (!entranceOpen || index >= FIRST_VIEWPORT_ROWS) return undefined
  return riseEntering({
    ms: duration.gentle,
    delayMs: delay.beat + index * stagger.list,
    ease: easing.gentle,
    reduceMotion,
  })
}
