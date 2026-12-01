import { useCallback } from 'react'
import * as Haptics from 'expo-haptics'
import {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import { duration, easing, pressScale } from '@tides/styleguide'
import { useTheme } from '@tides/ui/theme'

type UseOptionPressArgs = {
  onPress: () => void
}

export const useOptionPress = ({ onPress }: UseOptionPressArgs) => {
  const { colors } = useTheme()
  const scale = useSharedValue(1)
  const wash = useSharedValue(0)
  const reduceMotion = useReducedMotion()

  const pressStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }))
  const washStyle = useAnimatedStyle(() => ({
    backgroundColor: colors.material.cardWashPress,
    opacity: wash.value,
  }))

  const handlePressIn = useCallback(() => {
    if (!reduceMotion) {
      scale.value = withTiming(pressScale.subtle, {
        duration: duration.fast,
        easing: easing.gentle,
      })
    }
    wash.value = withTiming(1, {
      duration: duration.gentle,
      easing: easing.gentle,
    })
  }, [reduceMotion, scale, wash])

  const handlePressOut = useCallback(() => {
    if (!reduceMotion) {
      scale.value = withTiming(1, {
        duration: duration.fast,
        easing: easing.gentle,
      })
    }
    wash.value = withTiming(0, {
      duration: duration.background,
      easing: easing.gentle,
    })
  }, [reduceMotion, scale, wash])

  const handlePress = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})
    onPress()
  }, [onPress])

  return {
    pressStyle,
    washStyle,
    handlers: { onPress: handlePress, onPressIn: handlePressIn, onPressOut: handlePressOut },
  } as const
}
