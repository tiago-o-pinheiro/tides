import { useEffect } from 'react'
import {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
  type AnimatedStyle,
} from 'react-native-reanimated'
import { duration, easing, opacity } from '@tides/styleguide'

const RECEDE_FRACTION = 0.4

export const useOrbYield = (play: boolean): AnimatedStyle => {
  const groupOpacity = useSharedValue(1)

  useEffect(() => {
    if (!play) return
    groupOpacity.value = withSequence(
      withTiming(opacity.orbYield, {
        duration: duration.orbYield * RECEDE_FRACTION,
        easing: easing.gentle,
      }),
      withTiming(1, {
        duration: duration.orbYield * (1 - RECEDE_FRACTION),
        easing: easing.gentle,
      }),
    )
  }, [play, groupOpacity])

  return useAnimatedStyle(() => ({ opacity: groupOpacity.value }))
}
