import { useEffect } from 'react'
import {
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import { duration, easing } from '@tides/styleguide'
import { useReduceMotion } from './use-reduce-motion'
import { useTheme } from './use-theme'

export type ChromeFillVariant = 'plain' | 'onImage' | 'floating'

const STAGES = [0, 1, 2]
const STAGE_OF: Record<ChromeFillVariant, number> = { plain: 0, onImage: 1, floating: 2 }

export const useChromeFill = (variant: ChromeFillVariant) => {
  const { colors } = useTheme()
  const reduceMotion = useReduceMotion()
  const stage = useSharedValue(STAGE_OF[variant])

  useEffect(() => {
    stage.value = withTiming(STAGE_OF[variant], {
      duration: reduceMotion ? 0 : duration.normal,
      easing: easing.gentle,
    })
  }, [variant, reduceMotion, stage])

  const fillStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      stage.value,
      STAGES,
      [colors.surface.button, colors.surface.buttonOnImage, colors.surface.buttonFloating],
    ),
    borderTopColor: interpolateColor(
      stage.value,
      STAGES,
      [colors.surface.buttonEdge, 'transparent', colors.surface.buttonEdge],
    ),
  }))

  const inkStyle = useAnimatedStyle(() => ({
    color: interpolateColor(
      stage.value,
      STAGES,
      [colors.text.secondary, colors.text.onImage, colors.text.secondary],
    ),
  }))

  const restInkStyle = useAnimatedStyle(() => ({ opacity: interpolate(stage.value, STAGES, [1, 0, 1]) }))
  const imageInkStyle = useAnimatedStyle(() => ({ opacity: interpolate(stage.value, STAGES, [0, 1, 0]) }))

  return { fillStyle, inkStyle, restInkStyle, imageInkStyle } as const
}
