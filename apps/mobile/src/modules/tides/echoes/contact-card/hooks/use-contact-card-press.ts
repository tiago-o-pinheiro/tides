import { useCallback, useState } from 'react'
import * as Haptics from 'expo-haptics'
import {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import { duration, easing } from '@tides/styleguide'
import { alpha } from '@tides/utils'
import { byScheme, useTheme } from '@tides/ui/theme'

const restFillFor = byScheme((colors) => alpha(colors.material.cardWashPress, 0))
const pressedFillFor = byScheme((colors) => colors.material.cardWashPress)

export const useContactCardPress = (reduceMotion: boolean) => {
  const { scheme } = useTheme()
  const PRESSED_FILL = pressedFillFor(scheme)
  const REST_FILL = restFillFor(scheme)
  const [open, setOpen] = useState(false)
  const pressure = useSharedValue(0)

  const washStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(pressure.value, [0, 1], [REST_FILL, PRESSED_FILL]),
  }))

  const handlePressIn = useCallback(() => {
    pressure.value = reduceMotion
      ? 1
      : withTiming(1, { duration: duration.gentle, easing: easing.gentle })
  }, [pressure, reduceMotion])

  const handlePressOut = useCallback(() => {
    pressure.value = reduceMotion
      ? 0
      : withTiming(0, { duration: duration.background, easing: easing.gentle })
  }, [pressure, reduceMotion])

  const handleOpen = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})
    setOpen(true)
  }, [])

  const handleClose = useCallback(() => {
    setOpen(false)
  }, [])

  return {
    open,
    washStyle,
    handleOpen,
    handleClose,
    handlePressIn,
    handlePressOut,
  } as const
}
