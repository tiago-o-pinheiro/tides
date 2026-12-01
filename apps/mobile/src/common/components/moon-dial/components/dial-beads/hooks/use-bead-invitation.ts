import { useEffect, useRef } from 'react'
import {
  cancelAnimation,
  Easing,
  type SharedValue,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated'
import { useReduceMotion } from '../../../../../hooks/use-reduce-motion'
import { useAmbientMotion } from '../../../../ambient-motion'

type Options = {
  dragging: boolean
  holding: boolean
  value: number | null
}

export type BeadInvitation = {
  phase: SharedValue<number>
  invited: SharedValue<boolean>
  reduceMotion: boolean
}

export const INVITATION_PERIOD_MS = 3600
export const INVITATION_TRAVEL_FRACTION = 0.625

export const INVITATION_LIFT_PEAK = 0.14

export const INVITATION_WINDOW_HALF = 0.075

export const INVITATION_STATIC_LIFT = 0.06
export const INVITATION_STATIC_LIFT_INDEX = 2

export const useBeadInvitation = ({
  dragging,
  holding,
  value,
}: Options): BeadInvitation => {
  const reduceMotion = useReduceMotion()
  const awake = useAmbientMotion()

  const invited = useSharedValue<boolean>(true)
  const hasChosenOnce = useRef<boolean>(value !== null)

  const phase = useSharedValue<number>(0)

  useEffect(() => {
    if (reduceMotion) return

    if (!awake || !invited.value) {
      cancelAnimation(phase)
      return
    }

    const remainingDuration = Math.round(INVITATION_PERIOD_MS * (1 - phase.value))

    phase.value = withTiming(
      1,
      { duration: remainingDuration, easing: Easing.linear },
      (finished) => {
        'worklet'
        if (!finished) return
        phase.value = 0
        phase.value = withRepeat(
          withTiming(1, { duration: INVITATION_PERIOD_MS, easing: Easing.linear }),
          -1,
          false,
        )
      },
    )
    return () => {
      cancelAnimation(phase)
    }
  }, [phase, reduceMotion, awake])

  useEffect(() => {
    if (!invited.value) return
    if (value !== null) hasChosenOnce.current = true
    if (dragging || holding || hasChosenOnce.current) {
      invited.value = false
      cancelAnimation(phase)
    }
  }, [dragging, holding, value, invited, phase])

  return { phase, invited, reduceMotion } as const
}

export const composeInvitationLift = (
  index: number,
  beadCount: number,
  phaseValue: number,
  invitedValue: boolean,
  reduceMotion: boolean,
): number => {
  'worklet'
  if (!invitedValue) return 0
  if (reduceMotion) {
    return index === INVITATION_STATIC_LIFT_INDEX ? INVITATION_STATIC_LIFT : 0
  }
  const centre =
    beadCount === 1
      ? INVITATION_TRAVEL_FRACTION / 2
      : (index / (beadCount - 1)) * INVITATION_TRAVEL_FRACTION
  const distance = Math.abs(phaseValue - centre)
  if (distance >= INVITATION_WINDOW_HALF) return 0
  const cosShape =
    0.5 * (1 + Math.cos((distance / INVITATION_WINDOW_HALF) * Math.PI))
  return cosShape * INVITATION_LIFT_PEAK
}
