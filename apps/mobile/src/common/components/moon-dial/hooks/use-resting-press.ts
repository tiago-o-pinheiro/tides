import { useMemo } from 'react'
import type { AccessibilityProps } from 'react-native'
import { Gesture } from 'react-native-gesture-handler'
import {
  runOnJS,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import { duration, easing, pressScale } from '@tides/styleguide'
import { useDialHaptics } from './use-dial-haptics'

type Options = {
  onRestingPress: (() => void) | undefined
  label: string | undefined
  hint: string | undefined
}

export const useRestingPress = ({ onRestingPress, label, hint }: Options) => {
  const scale = useSharedValue(1)
  const { fireBeadTapHaptic } = useDialHaptics()

  const gesture = useMemo(() => {
    if (onRestingPress === undefined) return null
    return Gesture.Tap()
      .onBegin(() => {
        'worklet'
        scale.value = withTiming(pressScale.default, {
          duration: duration.fast,
          easing: easing.gentle,
        })
        runOnJS(fireBeadTapHaptic)()
      })
      .onFinalize((_event, success) => {
        'worklet'
        scale.value = withTiming(1, { duration: duration.fast, easing: easing.gentle })
        if (success) runOnJS(onRestingPress)()
      })
  }, [onRestingPress, scale, fireBeadTapHaptic])

  const accessibility: AccessibilityProps | null =
    onRestingPress === undefined
      ? null
      : {
          accessible: true,
          accessibilityRole: 'button',
          ...(label === undefined ? {} : { accessibilityLabel: label }),
          ...(hint === undefined ? {} : { accessibilityHint: hint }),
          accessibilityElementsHidden: false,
          importantForAccessibility: 'auto',
          accessibilityActions: [{ name: 'activate' }],
          onAccessibilityAction: () => onRestingPress(),
        }

  return { gesture, scale, accessibility } as const
}
