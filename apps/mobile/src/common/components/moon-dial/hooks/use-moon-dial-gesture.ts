import { useCallback, useEffect, useState } from 'react'
import { Gesture } from 'react-native-gesture-handler'
import {
  cancelAnimation,
  runOnJS,
  useAnimatedReaction,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated'
import { dialGeometry, duration, easing } from '@tides/styleguide'
import { useDialHaptics } from './use-dial-haptics'

type Options = {
  value: number | null
  beadCount: number
  interactive: boolean
  onChange: (next: number) => void
  onHoldComplete: () => void
}

const STEP_PX = dialGeometry.scrubStepPx

const EDGE_RESISTANCE = 0.45

const PAN_ACTIVE_OFFSET_X = 4
const PAN_FAIL_OFFSET_Y = 12
const PAN_MIN_DISTANCE = 4

const HOLD_MAX_DISTANCE = 10

export const useMoonDialGesture = ({
  value,
  beadCount,
  interactive,
  onChange,
  onHoldComplete,
}: Options) => {
  const reducedMotion = useReducedMotion()
  const { fireBeadTapHaptic, fireHoldStartHaptic, fireHoldCompleteHaptic } = useDialHaptics()

  const scrub = useSharedValue<number>(value ?? (beadCount - 1) / 2)
  const holdProgress = useSharedValue<number>(0)
  const scrubStart = useSharedValue<number>(0)
  const dragMoved = useSharedValue<boolean>(false)

  const commitPulse = useSharedValue<number>(0)

  const [aimedIndex, setAimedIndex] = useState<number | null>(value)
  const [committedTarget, setCommittedTarget] = useState<number | null>(value)
  const [holding, setHolding] = useState<boolean>(false)
  const [dragging, setDragging] = useState<boolean>(false)
  const aimedShared = useDerivedValue<number>(() => {
    const clamped = Math.max(0, Math.min(beadCount - 1, scrub.value))
    return Math.round(clamped)
  })
  useAnimatedReaction(
    () => aimedShared.value,
    (next, previous) => {
      if (next !== previous) {
        runOnJS(setAimedIndex)(next)
      }
    },
  )

  useEffect(() => {
    if (value === null) return
    setCommittedTarget(value)
    if (reducedMotion) {
      scrub.value = value
      return
    }
    scrub.value = withTiming(value, {
      duration: duration.slow,
      easing: easing.gentle,
    })
  }, [value, scrub, reducedMotion])

  const hasChosen = useSharedValue<boolean>(value !== null)
  useEffect(() => {
    hasChosen.value = value !== null
  }, [value, hasChosen])

  const firePulse = () => {
    if (reducedMotion) return
    commitPulse.value = 0
    commitPulse.value = withSequence(
      withTiming(1, { duration: duration.slow, easing: easing.gentle }),
      withTiming(0, { duration: duration.slow, easing: easing.gentle }),
    )
  }

  const pan = Gesture.Pan()
    .activeOffsetX([-PAN_ACTIVE_OFFSET_X, PAN_ACTIVE_OFFSET_X])
    .failOffsetY([-PAN_FAIL_OFFSET_Y, PAN_FAIL_OFFSET_Y])
    .minDistance(PAN_MIN_DISTANCE)
    .onStart(() => {
      'worklet'
      scrubStart.value = scrub.value
      dragMoved.value = false
    })
    .onUpdate((e) => {
      'worklet'
      if (Math.abs(e.translationX) > PAN_ACTIVE_OFFSET_X) {
        if (!dragMoved.value) {
          dragMoved.value = true
          runOnJS(setDragging)(true)
        }
      }
      let next = scrubStart.value + e.translationX / STEP_PX
      if (next < 0) next = next * EDGE_RESISTANCE
      const max = beadCount - 1
      if (next > max) next = max + (next - max) * EDGE_RESISTANCE
      scrub.value = next
    })
    .onEnd(() => {
      'worklet'
      const max = beadCount - 1
      const snapped = Math.max(0, Math.min(max, Math.round(scrub.value)))
      if (reducedMotion) {
        scrub.value = snapped
      } else {
        scrub.value = withTiming(snapped, {
          duration: duration.slow,
          easing: easing.gentle,
        })
      }
      const didDrag = dragMoved.value
      const isWakeUp = !didDrag && !hasChosen.value
      if (didDrag || isWakeUp) {
        runOnJS(setCommittedTarget)(snapped)
        runOnJS(firePulse)()
        runOnJS(onChange)(snapped)
      }
      runOnJS(setDragging)(false)
    })

  const longPress = Gesture.LongPress()
    .minDuration(duration.holdIntent)
    .maxDistance(HOLD_MAX_DISTANCE)
    .onStart(() => {
      'worklet'
      if (!hasChosen.value) return
      runOnJS(setHolding)(true)
      if (reducedMotion) {
        holdProgress.value = 1
        runOnJS(onHoldComplete)()
        runOnJS(fireHoldCompleteHaptic)()
        return
      }
      runOnJS(fireHoldStartHaptic)()
      holdProgress.value = withTiming(
        1,
        { duration: duration.holdCommit, easing: easing.gentle },
        (finished) => {
          'worklet'
          if (finished) {
            runOnJS(onHoldComplete)()
            runOnJS(fireHoldCompleteHaptic)()
          }
        },
      )
    })
    .onFinalize((_e, success) => {
      'worklet'
      if (!success) {
        cancelAnimation(holdProgress)
        holdProgress.value = withTiming(0, {
          duration: duration.gentle,
          easing: easing.gentle,
        })
      } else {
        holdProgress.value = withTiming(0, {
          duration: duration.gentle,
          easing: easing.gentle,
        })
      }
      runOnJS(setHolding)(false)
    })

  const composed = Gesture.Simultaneous(
    pan.enabled(interactive),
    longPress.enabled(interactive),
  )

  const handleBeadJump = useCallback(
    (i: number) => {
      if (!interactive) return
      fireBeadTapHaptic()
      setCommittedTarget(i)
      if (reducedMotion) {
        scrub.value = i
      } else {
        scrub.value = withTiming(i, {
          duration: duration.slow,
          easing: easing.gentle,
        })
      }
      firePulse()
      onChange(i)
    },
    [fireBeadTapHaptic, onChange, scrub, reducedMotion, interactive],
  )


  const displayedWordIndex = dragging ? aimedIndex : committedTarget

  const displayedMoodFamily = dragging ? aimedIndex : committedTarget

  return {
    composed,
    scrub,
    holdProgress,
    aimedIndex,
    displayedWordIndex,
    displayedMoodFamily,
    dragging,
    holding,
    commitPulse,
    handleBeadJump,
  } as const
}
