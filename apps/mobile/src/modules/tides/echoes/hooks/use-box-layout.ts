import { useMemo } from 'react'
import { LinearTransition } from 'react-native-reanimated'
import { duration, easing } from '@tides/styleguide'
import { useReduceMotion } from '../../../../common/hooks/use-reduce-motion'

export const useBoxLayout = () => {
  const reduceMotion = useReduceMotion()
  return useMemo(
    () => (reduceMotion ? {} : { layout: LinearTransition.duration(duration.gentle).easing(easing.gentle) }),
    [reduceMotion],
  )
}
