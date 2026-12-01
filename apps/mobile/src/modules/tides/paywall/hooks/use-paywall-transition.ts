import { useEffect, useState } from 'react'
import { useWindowDimensions } from 'react-native'
import {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import { duration, easing } from '@tides/styleguide'
import { useReduceMotion } from '../../../../common/hooks/use-reduce-motion'

type UsePaywallTransitionArgs = {
  open: boolean
  onClosed: () => void
}

export const usePaywallTransition = ({
  open,
  onClosed,
}: UsePaywallTransitionArgs) => {
  const { height } = useWindowDimensions()
  const reduceMotion = useReduceMotion()
  const [mounted, setMounted] = useState(open)

  const progress = useSharedValue(0)

  useEffect(() => {
    if (open) setMounted(true)
  }, [open])

  useEffect(() => {
    if (!mounted) return
    if (open) {
      progress.value = withTiming(1, {
        duration: reduceMotion ? duration.normal : duration.stage,
        easing: reduceMotion ? easing.gentle : easing.silk,
      })
      return
    }
    progress.value = withTiming(
      0,
      {
        duration: reduceMotion ? duration.normal : duration.background,
        easing: reduceMotion ? easing.gentle : easing.exit,
      },
      (finished) => {
        if (finished) runOnJS(setMounted)(false)
      },
    )
  }, [open, mounted, reduceMotion, progress])

  useEffect(() => {
    if (!mounted && !open) onClosed()
  }, [mounted, open, onClosed])

  const style = useAnimatedStyle(() => {
    if (reduceMotion) return { opacity: progress.value }
    return {
      opacity: progress.value,
      transform: [{ translateY: (1 - progress.value) * height }],
    }
  })

  return { mounted, style }
}
