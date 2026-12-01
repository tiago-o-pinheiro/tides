import { useEffect, useRef } from 'react'
import { useSharedValue, withTiming } from 'react-native-reanimated'
import { duration, easing } from '@tides/styleguide'
import { useReduceMotion } from '../../../hooks/use-reduce-motion'
import { type ButtonVariant } from '../button.types'

export const usePrimaryProgress = (variant: ButtonVariant) => {
  const reduceMotion = useReduceMotion()
  const target = variant === 'primary' ? 1 : 0
  const progress = useSharedValue(target)
  const previousVariant = useRef(variant)

  useEffect(() => {
    if (previousVariant.current === variant) return
    previousVariant.current = variant
    progress.value = reduceMotion
      ? target
      : withTiming(target, { duration: duration.gentle, easing: easing.gentle })
  }, [variant, target, reduceMotion, progress])

  return progress
}
