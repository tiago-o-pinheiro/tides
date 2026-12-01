import { useEffect, useState } from 'react'
import {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import { duration, easing, revealTranslateY } from '@tides/styleguide'
import { useReduceMotion } from './use-reduce-motion'

type UseSurfaceTransitionArgs = {
  open: boolean
  onClosed: () => void
}

export const useSurfaceTransition = ({
  open,
  onClosed,
}: UseSurfaceTransitionArgs) => {
  const reduceMotion = useReduceMotion()
  const [mounted, setMounted] = useState(open)

  const opacity = useSharedValue(open ? 1 : 0)
  const translateY = useSharedValue(open ? 0 : revealTranslateY)

  useEffect(() => {
    if (open) setMounted(true)
  }, [open])

  useEffect(() => {
    if (!mounted) return
    if (open) {
      const config = {
        duration: reduceMotion ? duration.normal : duration.stage,
        easing: reduceMotion ? easing.gentle : easing.silk,
      }
      opacity.value = withTiming(1, config)
      if (!reduceMotion) {
        translateY.value = withTiming(0, config)
      }
      return
    }
    const config = {
      duration: reduceMotion ? duration.normal : duration.background,
      easing: reduceMotion ? easing.gentle : easing.exit,
    }
    if (!reduceMotion) {
      translateY.value = withTiming(revealTranslateY, config)
    }
    opacity.value = withTiming(0, config, (finished) => {
      if (finished) runOnJS(setMounted)(false)
    })
  }, [open, mounted, reduceMotion, opacity, translateY])

  useEffect(() => {
    if (!mounted && !open) onClosed()
  }, [mounted, open, onClosed])

  const surfaceStyle = useAnimatedStyle(() => {
    if (reduceMotion) {
      return { opacity: opacity.value }
    }
    return {
      opacity: opacity.value,
      transform: [{ translateY: translateY.value }],
    }
  })

  return { mounted, surfaceStyle }
}
