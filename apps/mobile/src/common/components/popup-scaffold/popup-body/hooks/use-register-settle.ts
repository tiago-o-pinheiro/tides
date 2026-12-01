import { useEffect, useRef } from 'react'
import { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import { duration, easing, opacity } from '@tides/styleguide'
import { type BodyRegister } from '../../popup-scaffold.types'

export const useRegisterSettle = (register: BodyRegister, reduceMotion: boolean) => {
  const arrival = useSharedValue<number>(opacity.set)
  const settledRegister = useRef(register)

  useEffect(() => {
    if (settledRegister.current === register) return
    settledRegister.current = register
    if (reduceMotion) {
      arrival.value = opacity.set
      return
    }
    arrival.value = opacity.arrival.body
    arrival.value = withTiming(opacity.set, {
      duration: duration.gentle,
      easing: easing.gentle,
    })
  }, [register, reduceMotion, arrival])

  return useAnimatedStyle(() => ({ opacity: arrival.value }))
}
