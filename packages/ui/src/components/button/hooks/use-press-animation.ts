import { useCallback, useEffect } from 'react'
import * as Haptics from 'expo-haptics'
import {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated'
import { duration, easing, pressScale } from '@tides/styleguide'
import { useReduceMotion } from '../../../hooks/use-reduce-motion'
import { byScheme, useTheme } from '../../../theme'

const fillLaddersFor = byScheme((colors) => ({
  primary: {
    rest: colors.sage.emph,
    press: colors.sage.press,
    sending: colors.sage.sending,
    disabled: colors.sage.soft,
  },
  secondary: {
    rest: colors.surface.button,
    press: colors.material.quietWashPress,
    disabled: colors.ink.wash,
  },
}))

type PressAnimationOptions = {
  disabled?: boolean
  loading?: boolean
  primaryProgress?: SharedValue<number>
  onPress?: (() => void) | undefined
}

export const usePressAnimation = ({
  disabled = false,
  loading = false,
  primaryProgress,
  onPress,
}: PressAnimationOptions = {}) => {
  const { scheme } = useTheme()
  const reduceMotion = useReduceMotion()
  const { primary, secondary } = fillLaddersFor(scheme)
  const inert = disabled || loading
  const fillCarriesFeedback = primaryProgress !== undefined
  const scaleSkipped = reduceMotion && fillCarriesFeedback
  const scale = useSharedValue(1)
  const pressed = useSharedValue(0)
  const sending = useSharedValue(0)

  useEffect(() => {
    sending.value = reduceMotion
      ? loading ? 1 : 0
      : withTiming(loading ? 1 : 0, { duration: duration.normal, easing: easing.gentle })
  }, [loading, reduceMotion, sending])

  const animatedStyle = useAnimatedStyle(() => {
    const transform = [{ scale: scale.value }]
    if (!primaryProgress) return { transform }
    const secondaryFill = disabled
      ? secondary.disabled
      : interpolateColor(pressed.value, [0, 1], [secondary.rest, secondary.press])
    const primaryFill = disabled
      ? primary.disabled
      : interpolateColor(
          pressed.value,
          [0, 1],
          [interpolateColor(sending.value, [0, 1], [primary.rest, primary.sending]), primary.press],
        )
    return {
      transform,
      backgroundColor: interpolateColor(
        primaryProgress.value,
        [0, 1],
        [secondaryFill, primaryFill],
      ),
    }
  })

  const handlePressIn = useCallback(() => {
    if (inert) return
    scale.value = scaleSkipped
      ? 1
      : withTiming(pressScale.default, { duration: duration.fast, easing: easing.gentle })
    pressed.value = reduceMotion
      ? 1
      : withTiming(1, { duration: duration.normal, easing: easing.gentle })
  }, [inert, scaleSkipped, reduceMotion, scale, pressed])

  const handlePressOut = useCallback(() => {
    scale.value = scaleSkipped
      ? 1
      : withTiming(1, { duration: duration.fast, easing: easing.gentle })
    pressed.value = reduceMotion
      ? 0
      : withTiming(0, { duration: duration.normal, easing: easing.gentle })
  }, [scaleSkipped, reduceMotion, scale, pressed])

  const handlePress = useCallback(() => {
    if (inert || !onPress) return
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})
    onPress()
  }, [inert, onPress])

  return { animatedStyle, handlePressIn, handlePressOut, handlePress } as const
}
