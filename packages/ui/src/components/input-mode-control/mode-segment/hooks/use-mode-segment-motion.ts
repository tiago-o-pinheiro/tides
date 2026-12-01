import { useCallback, useEffect } from 'react'
import { interpolateColor, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import { duration, easing, pressScale } from '@tides/styleguide'
import { useReduceMotion } from '../../../../hooks/use-reduce-motion'
import { useTheme } from '../../../../hooks/use-theme'

const TRANSPARENT = 'rgba(0,0,0,0)'

export const useModeSegmentMotion = (selected: boolean) => {
  const { colors } = useTheme()
  const reduceMotion = useReduceMotion()
  const chosen = useSharedValue(selected ? 1 : 0)
  const pressed = useSharedValue(0)

  useEffect(() => {
    chosen.value = reduceMotion
      ? selected ? 1 : 0
      : withTiming(selected ? 1 : 0, { duration: duration.tabLabelInk, easing: easing.gentle })
  }, [selected, reduceMotion, chosen])

  const fillStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(chosen.value, [0, 1], [TRANSPARENT, colors.surface.button]),
    transform: [{ scale: reduceMotion ? 1 : 1 - pressed.value * (1 - pressScale.subtle) }],
  }))
  const inkStyle = useAnimatedStyle(() => ({
    color: interpolateColor(chosen.value, [0, 1], [colors.text.secondary, colors.text.primary]),
  }))

  const handlePressIn = useCallback(() => {
    pressed.value = withTiming(1, { duration: duration.fast, easing: easing.gentle })
  }, [pressed])
  const handlePressOut = useCallback(() => {
    pressed.value = withTiming(0, { duration: duration.fast, easing: easing.gentle })
  }, [pressed])

  return { fillStyle, inkStyle, handlePressIn, handlePressOut } as const
}
