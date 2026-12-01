import { useCallback, useRef } from 'react'
import * as Haptics from 'expo-haptics'
import {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import { duration, easing } from '@tides/styleguide'

type UseHoldToCommitArgs = {
  onCommit: () => void
}

/**
 * Deliberately exempt from reduced-motion gating (spec §7.15): the fill is a
 * safety affordance, not decoration — it must keep conveying cause-and-effect.
 */
export const useHoldToCommit = ({ onCommit }: UseHoldToCommitArgs) => {
  const progress = useSharedValue(0)
  const committed = useRef(false)

  const fireCommit = useCallback(() => {
    if (committed.current) return
    committed.current = true
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})
    onCommit()
  }, [onCommit])

  const start = useCallback(() => {
    if (committed.current) return
    progress.value = withTiming(
      1,
      { duration: duration.holdCommit, easing: Easing.linear },
      (finished) => {
        if (finished) runOnJS(fireCommit)()
      },
    )
  }, [progress, fireCommit])

  const release = useCallback(() => {
    if (committed.current) return
    progress.value = withTiming(0, { duration: duration.breeze, easing: easing.exit })
  }, [progress])

  const reset = useCallback(() => {
    committed.current = false
    progress.value = 0
  }, [progress])

  const fillStyle = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%`,
  }))

  return { fillStyle, start, release, reset } as const
}
