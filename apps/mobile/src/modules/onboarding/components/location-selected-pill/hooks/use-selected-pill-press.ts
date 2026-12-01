import { useEffect } from 'react'
import {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import { duration, easing, pressScale } from '@tides/styleguide'

export type SelectedPillFill = { rest: string; pressed: string }

export const useSelectedPillPress = (fill: SelectedPillFill, acknowledging: boolean) => {
  const scale = useSharedValue(1)
  const fillLevel = useSharedValue(0)

  useEffect(() => {
    fillLevel.value = withTiming(acknowledging ? 1 : 0, {
      duration: acknowledging ? duration.fast : duration.gentle,
      easing: easing.gentle,
    })
  }, [acknowledging, fillLevel])

  const handlePressIn = () => {
    scale.value = withTiming(pressScale.subtle, {
      duration: duration.fast,
      easing: easing.gentle,
    })
    fillLevel.value = withTiming(1, {
      duration: duration.fast,
      easing: easing.gentle,
    })
  }

  const handlePressOut = () => {
    scale.value = withTiming(1, {
      duration: duration.fast,
      easing: easing.gentle,
    })
    fillLevel.value = withTiming(acknowledging ? 1 : 0, {
      duration: duration.gentle,
      easing: easing.gentle,
    })
  }

  const containerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }))

  const fillStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(fillLevel.value, [0, 1], [fill.rest, fill.pressed]),
  }))

  return { containerStyle, fillStyle, handlePressIn, handlePressOut } as const
}
