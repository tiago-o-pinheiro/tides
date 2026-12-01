import { useCallback, useEffect, useState } from 'react'
import * as Haptics from 'expo-haptics'
import {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import { duration, easing, pressScale } from '@tides/styleguide'
import { byScheme, useTheme } from '@tides/ui/theme'

type UseSharePillPressArgs = {
  held: boolean
  reduceMotion: boolean
}

const restFillFor = byScheme((colors) => colors.material.cardWashPress)
const engagedFillFor = byScheme((colors) => colors.sage.soft)
const restBorderFor = byScheme((colors) => colors.material.hairlineCreamStrong)
const engagedBorderFor = byScheme((colors) => colors.sage.emph)

export const useSharePillPress = ({ held, reduceMotion }: UseSharePillPressArgs) => {
  const { scheme } = useTheme()
  const ENGAGED_BORDER = engagedBorderFor(scheme)
  const ENGAGED_FILL = engagedFillFor(scheme)
  const REST_BORDER = restBorderFor(scheme)
  const REST_FILL = restFillFor(scheme)
  const [pressed, setPressed] = useState(false)
  const engaged = pressed || held
  const engagement = useSharedValue(0)

  useEffect(() => {
    const target = engaged ? 1 : 0
    engagement.value = reduceMotion
      ? target
      : withTiming(target, { duration: duration.fast, easing: easing.standard })
  }, [engaged, reduceMotion, engagement])

  const animatedStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(engagement.value, [0, 1], [REST_FILL, ENGAGED_FILL]),
    borderColor: interpolateColor(engagement.value, [0, 1], [REST_BORDER, ENGAGED_BORDER]),
    transform: [{ scale: reduceMotion ? 1 : 1 - (1 - pressScale.default) * engagement.value }],
  }))

  const handlePressIn = useCallback(() => {
    setPressed(true)
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})
  }, [])

  const handlePressOut = useCallback(() => setPressed(false), [])

  return { engaged, animatedStyle, handlePressIn, handlePressOut } as const
}
