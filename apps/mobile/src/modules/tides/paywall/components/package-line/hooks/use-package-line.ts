import { useEffect } from 'react'
import * as Haptics from 'expo-haptics'
import {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import { duration, easing } from '@tides/styleguide'
import { useReduceMotion } from '../../../../../../common/hooks/use-reduce-motion'
import { useTheme } from '@tides/ui/theme'

type UsePackageLineArgs = {
  selected: boolean
  onSelect: () => void
}

export const usePackageLine = ({ selected, onSelect }: UsePackageLineArgs) => {
  const { colors, isLight: isLightTheme } = useTheme()
  const reduceMotion = useReduceMotion()
  const wash = useSharedValue(0)
  const selection = useSharedValue(selected ? 1 : 0)

  useEffect(() => {
    if (reduceMotion) {
      selection.value = selected ? 1 : 0
      return
    }
    selection.value = withTiming(selected ? 1 : 0, {
      duration: selected ? duration.gentle : duration.background,
      easing: easing.gentle,
    })
  }, [selected, reduceMotion, selection])

  const washStyle = useAnimatedStyle(() => ({ opacity: wash.value }))

  const cardBorderStyle = useAnimatedStyle(() => ({
    borderColor: interpolateColor(
      selection.value,
      [0, 1],
      [isLightTheme ? colors.orb.shadow : colors.material.hairlineCream, isLightTheme ? colors.sage.ink : colors.sage.emph],
    ),
  }))

  const ringStyle = useAnimatedStyle(() => ({
    borderColor: interpolateColor(
      selection.value,
      [0, 1],
      [isLightTheme ? colors.orb.shadow : colors.material.hairlineCream, isLightTheme ? colors.sage.ink : colors.sage.emph],
    ),
  }))

  const dotStyle = useAnimatedStyle(() => ({ opacity: selection.value }))

  const handlePressIn = () => {
    if (reduceMotion) {
      wash.value = 1
      return
    }
    wash.value = withTiming(1, {
      duration: duration.gentle,
      easing: easing.gentle,
    })
  }

  const handlePressOut = () => {
    if (reduceMotion) {
      wash.value = 0
      return
    }
    wash.value = withTiming(0, {
      duration: duration.background,
      easing: easing.gentle,
    })
  }

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})
    onSelect()
  }

  return {
    washStyle,
    cardBorderStyle,
    ringStyle,
    dotStyle,
    handlePressIn,
    handlePressOut,
    handlePress,
  } as const
}
