import { useEffect, useState } from 'react'
import {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import { duration, easing } from '@tides/styleguide'
import { useReduceMotion } from '../../../../../common/hooks/use-reduce-motion'

export const useEntryFlowMotion = (open: boolean) => {
  const reduceMotion = useReduceMotion()
  const [mounted, setMounted] = useState(open)
  const openProgress = useSharedValue(0)

  useEffect(() => {
    if (open) setMounted(true)
  }, [open])

  useEffect(() => {
    if (!mounted) return
    if (open) {
      openProgress.value = withTiming(1, {
        duration: reduceMotion ? duration.normal : duration.stage,
        easing: easing.silk,
      })
      return
    }
    openProgress.value = withTiming(
      0,
      {
        duration: reduceMotion ? duration.normal : duration.breeze,
        easing: easing.silk,
      },
      (finished) => {
        if (finished) runOnJS(setMounted)(false)
      },
    )
  }, [open, mounted, reduceMotion, openProgress])

  const scrimStyle = useAnimatedStyle(() => ({
    opacity: openProgress.value,
  }))

  return { mounted, scrimStyle, openProgress } as const
}
