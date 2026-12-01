import { useEffect } from 'react'
import { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { easing, sizes } from '@tides/styleguide'
import { useReduceMotion } from '../../../../../common/hooks/use-reduce-motion'
import { keyboardTopOf } from '../sheet-layout'

type UseAccessoryLiftArgs = {
  keyboardHeight: number
  keyboardMs: number
}

export const useAccessoryLift = ({ keyboardHeight, keyboardMs }: UseAccessoryLiftArgs) => {
  const insets = useSafeAreaInsets()
  const reduceMotion = useReduceMotion()
  const lift =
    keyboardHeight > 0
      ? keyboardTopOf(keyboardHeight, insets.bottom)
      : Math.max(insets.bottom, sizes.composer.accessoryRestFloor)
  const animatedLift = useSharedValue(lift)

  useEffect(() => {
    animatedLift.value = reduceMotion ? lift : withTiming(lift, { duration: keyboardMs, easing: easing.silk })
  }, [lift, keyboardMs, reduceMotion, animatedLift])

  const barStyle = useAnimatedStyle(() => ({ bottom: animatedLift.value }))
  const regionStyle = useAnimatedStyle(() => ({
    paddingBottom: animatedLift.value + sizes.composer.accessoryBar,
  }))

  return { lift, barStyle, regionStyle } as const
}
