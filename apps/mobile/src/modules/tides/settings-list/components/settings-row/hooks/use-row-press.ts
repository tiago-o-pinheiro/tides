import { useEffect } from 'react'
import * as Haptics from 'expo-haptics'
import {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import { duration, easing, opacity as opacityTokens } from '@tides/styleguide'
import { useTheme } from '@tides/ui/theme'

type UseRowPressArgs = {
  dim: boolean
  washColor: string
  onPress?: (() => void) | undefined
}

export const useRowPress = ({ dim, washColor, onPress }: UseRowPressArgs) => {
  const { isLight: isLightTheme } = useTheme()
  const washProgress = useSharedValue(0)
  const fadeProgress = useSharedValue(0)
  const dimProgress = useSharedValue(dim ? 1 : 0)

  useEffect(() => {
    dimProgress.value = withTiming(dim ? 1 : 0, {
      duration: duration.slow,
      easing: easing.gentle,
    })
  }, [dim, dimProgress])

  const washStyle = useAnimatedStyle(() => ({
    opacity: washProgress.value,
    backgroundColor: washColor,
  }))

  const contentStyle = useAnimatedStyle(() => {
    const dimOpacity = interpolate(
      dimProgress.value,
      [0, 1],
      [1, isLightTheme ? opacityTokens.settingsRowDisabledLight : opacityTokens.disabled],
    )
    const pressOpacity = interpolate(fadeProgress.value, [0, 1], [1, 0.7])
    return { opacity: dimOpacity * pressOpacity }
  })

  const handlePressIn = () => {
    if (!onPress) return
    washProgress.value = withTiming(1, { duration: duration.instant, easing: easing.gentle })
    fadeProgress.value = withTiming(1, { duration: duration.fast, easing: easing.gentle })
  }

  const handlePressOut = () => {
    washProgress.value = withTiming(0, { duration: duration.gentle, easing: easing.gentle })
    fadeProgress.value = withTiming(0, { duration: duration.fast, easing: easing.gentle })
  }

  const handlePress = () => {
    if (!onPress) return
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})
    onPress()
  }

  return {
    washStyle,
    contentStyle,
    press: { handlePressIn, handlePressOut, handlePress },
  } as const
}
