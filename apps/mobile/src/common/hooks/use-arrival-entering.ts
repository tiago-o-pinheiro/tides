import { useState } from 'react'
import { FadeIn } from 'react-native-reanimated'
import { duration, easing } from '@tides/styleguide'
import { useReduceMotion } from './use-reduce-motion'

export const useArrivalEntering = (readyNow: boolean) => {
  const reduceMotion = useReduceMotion()
  const [startedReady] = useState(readyNow)
  if (startedReady || reduceMotion) return {}
  return { entering: FadeIn.duration(duration.slow).easing(easing.gentle) }
}
