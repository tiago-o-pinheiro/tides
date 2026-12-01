import { useRef } from 'react'
import { FadeIn } from 'react-native-reanimated'
import { duration, easing } from '@tides/styleguide'
import { useReduceMotion } from '../../../../../common/hooks/use-reduce-motion'

export const useTitleArrival = (reserving: boolean) => {
  const reduceMotion = useReduceMotion()
  const sawReserve = useRef(false)
  if (reserving) sawReserve.current = true
  return sawReserve.current && !reduceMotion
    ? { entering: FadeIn.duration(duration.slow).easing(easing.gentle) }
    : {}
}
