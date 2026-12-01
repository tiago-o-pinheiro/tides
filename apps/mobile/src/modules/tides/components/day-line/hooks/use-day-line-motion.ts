import { useEffect, useRef } from 'react'
import { FadeIn, FadeOut } from 'react-native-reanimated'
import { delay, duration, easing } from '@tides/styleguide'
import { useReduceMotion } from '../../../../../common/hooks/use-reduce-motion'

type UseDayLineMotionArgs = {
  eventKey: string
  resolved: boolean
  firstOpenToday: boolean
}

export const useDayLineMotion = ({
  eventKey,
  resolved,
  firstOpenToday,
}: UseDayLineMotionArgs) => {
  const reduceMotion = useReduceMotion()
  const shownLineKey = useRef<string | null>(null)
  const hasShownALine = shownLineKey.current !== null
  const isSwap = resolved && hasShownALine && shownLineKey.current !== eventKey

  useEffect(() => {
    if (resolved) shownLineKey.current = eventKey
  }, [resolved, eventKey])

  if (reduceMotion || !resolved) return {} as const

  const exiting = FadeOut.duration(duration.normal).easing(easing.exit)

  if (isSwap) {
    return {
      entering: FadeIn.duration(duration.slow)
        .easing(easing.gentle)
        .delay(duration.normal),
      exiting,
    } as const
  }

  if (!hasShownALine && firstOpenToday) {
    return {
      entering: FadeIn.duration(duration.slow)
        .easing(easing.gentle)
        .delay(delay.reveal),
      exiting,
    } as const
  }

  return { exiting } as const
}
