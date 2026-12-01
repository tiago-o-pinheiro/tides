import { useCallback, useEffect, useRef } from 'react'
import * as Haptics from 'expo-haptics'
import { duration, easingCurve } from '@tides/styleguide'
import { useReduceMotion } from '../../../hooks/use-reduce-motion'

const [curveX1, curveY1, curveX2, curveY2] = easingCurve.gentle

const BEZIER_SOLVE_ITERATIONS = 24

const bezierAxis = (t: number, first: number, second: number): number => {
  const inverse = 1 - t
  return 3 * inverse * inverse * t * first + 3 * inverse * t * t * second + t * t * t
}

const easeGentle = (progress: number): number => {
  if (progress <= 0) return 0
  if (progress >= 1) return 1
  let low = 0
  let high = 1
  let t = progress
  for (let iteration = 0; iteration < BEZIER_SOLVE_ITERATIONS; iteration += 1) {
    if (bezierAxis(t, curveX1, curveX2) < progress) low = t
    else high = t
    t = (low + high) / 2
  }
  return bezierAxis(t, curveY1, curveY2)
}

const repeatDelayAt = (elapsedMs: number, flattened: boolean): number => {
  if (flattened) return duration.stepperRepeatStart
  const progress = Math.min(Math.max(elapsedMs / duration.stepperRepeatRamp, 0), 1)
  const span = duration.stepperRepeatStart - duration.stepperRepeatFloor
  return duration.stepperRepeatFloor + span * (1 - easeGentle(progress))
}

type UseStepperRepeatArgs = {
  min: number
  max: number
  onStep: (next: number) => void
}

export const useStepperRepeat = ({ min, max, onStep }: UseStepperRepeatArgs) => {
  const reduceMotion = useReduceMotion()
  const currentRef = useRef<number>(min)
  const directionRef = useRef<1 | -1>(1)
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const clearTimers = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    timeoutRef.current = null
  }, [])

  useEffect(() => clearTimers, [clearTimers])

  const step = useCallback(() => {
    const span = max - min + 1
    const next = min + (((currentRef.current + directionRef.current - min) % span) + span) % span
    currentRef.current = next
    onStep(next)
  }, [min, max, onStep])

  const startHold = useCallback(
    (value: number, direction: 1 | -1) => {
      clearTimers()
      currentRef.current = value
      directionRef.current = direction
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})
      step()

      let rampElapsed = repeatDelayAt(0, reduceMotion)
      const tick = () => {
        step()
        const wait = repeatDelayAt(rampElapsed, reduceMotion)
        rampElapsed += wait
        timeoutRef.current = setTimeout(tick, wait)
      }
      timeoutRef.current = setTimeout(tick, duration.holdIntent + rampElapsed)
    },
    [clearTimers, step, reduceMotion],
  )

  const stopHold = useCallback(() => {
    clearTimers()
  }, [clearTimers])

  return { startHold, stopHold } as const
}
