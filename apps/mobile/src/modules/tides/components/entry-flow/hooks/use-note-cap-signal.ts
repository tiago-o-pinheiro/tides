import { useEffect, useRef } from 'react'
import * as Haptics from 'expo-haptics'
import {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import { duration, easing } from '@tides/styleguide'
import { useReduceMotion } from '../../../../../common/hooks/use-reduce-motion'
import { noteCapSignalThreshold } from '../lib/note-cap-threshold'

const PEAK_ALPHA = 0.34

const deriveAlpha = (count: number, limit: number, threshold: number): number => {
  if (count < threshold) return 0
  const span = limit - threshold
  const inside = Math.min(count - threshold, span)
  return (inside / span) * PEAK_ALPHA
}

export type NoteCapSignalArgs = {
  onCapReach?: () => void
  onCapRelease?: () => void
}

export type NoteCapSignal = {
  animatedStyle: ReturnType<typeof useAnimatedStyle>
  arm: () => void
}

export const useNoteCapSignal = (
  count: number,
  limit: number,
  args: NoteCapSignalArgs = {},
): NoteCapSignal => {
  const { onCapReach, onCapRelease } = args
  const threshold = noteCapSignalThreshold(limit)
  const reduceMotion = useReduceMotion()
  const opacity = useSharedValue(0)
  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }))
  const wasAboveThreshold = useRef(false)
  const hasFiredCapHaptic = useRef(false)
  const hasFiredCapReach = useRef(false)
  const wasAtCap = useRef(false)

  useEffect(() => {
    const above = count >= threshold
    const target = deriveAlpha(count, limit, threshold)

    if (above && !wasAboveThreshold.current) {
      if (reduceMotion) {
        opacity.value = target
      } else {
        opacity.value = withTiming(target, {
          duration: duration.gentle,
          easing: easing.gentle,
        })
      }
    } else if (!above && wasAboveThreshold.current) {
      if (reduceMotion) {
        opacity.value = 0
      } else {
        opacity.value = withTiming(0, {
          duration: duration.slow,
          easing: easing.gentle,
        })
      }
    } else if (above) {
      opacity.value = target
    }

    wasAboveThreshold.current = above
  }, [count, limit, threshold, reduceMotion, opacity])

  const reachedCap = count === limit
  const trulyDescended = count < threshold
  useEffect(() => {
    if (wasAtCap.current && trulyDescended) {
      onCapRelease?.()
      wasAtCap.current = false
    } else if (reachedCap) {
      wasAtCap.current = true
    }
    if (reachedCap && !hasFiredCapHaptic.current) {
      hasFiredCapHaptic.current = true
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    }
    if (reachedCap && !hasFiredCapReach.current) {
      hasFiredCapReach.current = true
      onCapReach?.()
    }
    if (trulyDescended) {
      hasFiredCapHaptic.current = false
      hasFiredCapReach.current = false
    }
  }, [reachedCap, trulyDescended, onCapReach, onCapRelease])

  const arm = () => {
    hasFiredCapHaptic.current = false
    hasFiredCapReach.current = false
  }

  return { animatedStyle, arm }
}
