import { useEffect } from 'react'
import { useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated'
import { easing } from '@tides/styleguide'
import { useReduceMotion } from '../../../../../common/hooks/use-reduce-motion'

export const useFooterRide = (lift: number, keyboardMs: number): SharedValue<number> => {
  const reduceMotion = useReduceMotion()
  const ride = useSharedValue(lift)

  useEffect(() => {
    ride.value = reduceMotion ? lift : withTiming(lift, { duration: keyboardMs, easing: easing.silk })
  }, [lift, keyboardMs, reduceMotion, ride])

  return ride
}
