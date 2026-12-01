import { useCallback, useEffect, useState } from 'react'
import { AccessibilityInfo } from 'react-native'
import {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import { delay, duration, easing } from '@tides/styleguide'
import { computeVisibleMs } from '../../../lib/reading-dwell'

export const HAZE_LINE_ENTER_DELAY_MS = duration.normal + delay.beat

type Options = {
  visible: boolean
  line: string
  onFinished: () => void
}

export const useDeclineHaze = ({ visible, line, onFinished }: Options) => {
  const [active, setActive] = useState(false)
  const [heldForScreenReader, setHeldForScreenReader] = useState(false)
  const contentOpacity = useSharedValue(1)

  const contentStyle = useAnimatedStyle(() => ({ opacity: contentOpacity.value }))

  const begin = useCallback(async (): Promise<void> => {
    const screenReaderOn = await AccessibilityInfo.isScreenReaderEnabled().catch(() => false)
    setHeldForScreenReader(screenReaderOn)
    setActive(true)
    contentOpacity.value = withTiming(0, {
      duration: duration.normal,
      easing: easing.exit,
    })
    if (screenReaderOn) AccessibilityInfo.announceForAccessibility(line)
  }, [contentOpacity, line])

  useEffect(() => {
    if (visible) return
    setActive(false)
    setHeldForScreenReader(false)
    contentOpacity.value = 1
  }, [visible, contentOpacity])

  useEffect(() => {
    if (!active || heldForScreenReader) return
    const timer = setTimeout(
      onFinished,
      HAZE_LINE_ENTER_DELAY_MS + computeVisibleMs(line.length),
    )
    return () => clearTimeout(timer)
  }, [active, heldForScreenReader, line, onFinished])

  return { active, heldForScreenReader, contentStyle, begin } as const
}
