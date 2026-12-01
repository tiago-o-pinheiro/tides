import { useCallback, useEffect } from 'react'
import {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import { duration, easing, pressScale, recede } from '@tides/styleguide'
import { useReduceMotion } from '../../../hooks/use-reduce-motion'
import { useTheme } from '../../../hooks/use-theme'

export type LabelChipState = 'rest' | 'open' | 'receded'

export const useLabelChipMotion = (state: LabelChipState) => {
  const { colors } = useTheme()
  const reduceMotion = useReduceMotion()
  const open = useSharedValue(state === 'open' ? 1 : 0)
  const receded = useSharedValue(state === 'receded' ? 1 : 0)
  const pressed = useSharedValue(0)

  useEffect(() => {
    const fillConfig = { duration: reduceMotion ? 0 : duration.normal, easing: easing.gentle }
    const recedeConfig = { duration: duration.gentle, easing: easing.gentle }
    open.value = withTiming(state === 'open' ? 1 : 0, fillConfig)
    receded.value = withTiming(state === 'receded' ? 1 : 0, recedeConfig)
  }, [state, reduceMotion, open, receded])

  const animatedStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(open.value, [0, 1], [colors.surface.chip, colors.surface.chipOpen]),
    opacity: 1 - receded.value * (1 - recede.opacity),
    transform: [{ scale: reduceMotion ? 1 : 1 - pressed.value * (1 - pressScale.default) }],
  }))

  const handlePressIn = useCallback(() => {
    pressed.value = withTiming(1, { duration: duration.fast, easing: easing.gentle })
  }, [pressed])

  const handlePressOut = useCallback(() => {
    pressed.value = withTiming(0, { duration: duration.fast, easing: easing.gentle })
  }, [pressed])

  return { animatedStyle, handlePressIn, handlePressOut } as const
}
