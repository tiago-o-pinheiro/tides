import { useEffect, useRef } from 'react'
import { type TextInput } from 'react-native'
import * as Haptics from 'expo-haptics'
import {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import { duration, easing, opacity } from '@tides/styleguide'

type Options = {
  mismatchToken: number
  dimmed: boolean
  onClear: () => void
  inputRef: React.RefObject<TextInput | null>
}

// The digits leave rather than shake: opacity out, value cleared at the trough,
// opacity back, focus restored.
export const useCodeMismatch = ({
  mismatchToken,
  dimmed,
  onClear,
  inputRef,
}: Options) => {
  const fade = useSharedValue(dimmed ? opacity.disabled : 1)
  const latestOnClear = useRef(onClear)
  latestOnClear.current = onClear

  useEffect(() => {
    fade.value = withTiming(dimmed ? opacity.disabled : 1, {
      duration: duration.gentle,
      easing: easing.gentle,
    })
  }, [dimmed, fade])

  useEffect(() => {
    if (mismatchToken === 0) return
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})
    fade.value = withTiming(0, { duration: duration.fast, easing: easing.exit })
    const timer = setTimeout(() => {
      latestOnClear.current()
      fade.value = withTiming(1, { duration: duration.fast, easing: easing.gentle })
      inputRef.current?.focus()
    }, duration.fast)
    return () => {
      clearTimeout(timer)
    }
  }, [mismatchToken, fade, inputRef])

  const digitsStyle = useAnimatedStyle(() => ({ opacity: fade.value }))

  return { digitsStyle } as const
}
