import { useEffect, useRef } from 'react'
import {
  cancelAnimation,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated'
import { easing } from '@tides/styleguide'

const TRAVEL_MS = 2600
const REST_MS = 1400

type Options = {
  value: number | null
  holding: boolean
}

export const useHoldInvitation = ({ value, holding }: Options) => {
  const reducedMotion = useReducedMotion()
  const travel = useSharedValue(0)
  const hasHeldOnceRef = useRef(false)

  useEffect(() => {
    if (holding) hasHeldOnceRef.current = true
  }, [holding])

  const visible = value !== null && !holding && !hasHeldOnceRef.current

  useEffect(() => {
    if (reducedMotion || !visible) {
      cancelAnimation(travel)
      travel.value = 0
      return
    }
    travel.value = withRepeat(
      withSequence(
        withTiming(1, { duration: TRAVEL_MS, easing: easing.gentle }),
        withTiming(1, { duration: REST_MS }),
      ),
      -1,
      false,
    )
    return () => {
      cancelAnimation(travel)
    }
  }, [reducedMotion, visible, travel])

  return { travel, visible, reducedMotion } as const
}
