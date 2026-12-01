import { useEffect, useRef, useState } from 'react'
import {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import { delay, duration, easing, revealTranslateY } from '@tides/styleguide'
import type { QuestionsStage } from '../../../questions.types'

type UseStageExchangeArgs = {
  stage: QuestionsStage
  reduceMotion: boolean
  onSettled: (stage: QuestionsStage) => void
}

export const useStageExchange = ({
  stage,
  reduceMotion,
  onSettled,
}: UseStageExchangeArgs) => {
  const [renderedStage, setRenderedStage] = useState<QuestionsStage>(stage)
  const [outgoingStage, setOutgoingStage] = useState<QuestionsStage | null>(null)
  const [arrived, setArrived] = useState(true)
  const arrival = useSharedValue(1)
  const travel = useSharedValue(0)
  const departure = useSharedValue(0)

  const settledRef = useRef(onSettled)
  useEffect(() => {
    settledRef.current = onSettled
  }, [onSettled])

  const exchangedRef = useRef<QuestionsStage>(stage)
  // Seeded with the opening surface so the flow announces the room it opens in.
  // Without it a screen reader is left on the surface underneath, which the user
  // can no longer see (spec §13).
  const arrivedStageRef = useRef<QuestionsStage | null>(stage)

  // The settle is announced from a render rather than from the timer that ends
  // the arrival: focus is moved to the incoming header on this callback, and the
  // layer is still hidden from the accessibility tree until the commit that
  // `arrived` drives has landed.
  useEffect(() => {
    if (!arrived) return
    const arrivedStage = arrivedStageRef.current
    if (!arrivedStage) return
    arrivedStageRef.current = null
    settledRef.current(arrivedStage)
  }, [arrived])

  useEffect(() => {
    if (stage === exchangedRef.current) return
    const leaving = exchangedRef.current
    exchangedRef.current = stage
    arrivedStageRef.current = stage
    setArrived(false)

    const closing = stage.kind === 'closing'
    const outMs = reduceMotion
      ? duration.normal
      : closing
        ? duration.background
        : duration.fast
    const inMs = closing
      ? duration.expand
      : reduceMotion
        ? duration.normal
        : duration.gentle
    // The last item hands over on the longest beat in the flow: the outgoing
    // surface finishes leaving inside a 600 ms gap, and nothing appears in it
    // (spec §9.2). Every other exchange is a cross-fade with no gap at all.
    const beforeArrival = closing ? delay.ambient : 0

    setOutgoingStage(leaving)
    setRenderedStage(stage)

    departure.value = 1
    departure.value = withTiming(0, {
      duration: outMs,
      easing: reduceMotion ? easing.gentle : easing.exit,
    })

    arrival.value = 0
    if (!reduceMotion) travel.value = revealTranslateY

    const arriving = {
      duration: inMs,
      easing: reduceMotion ? easing.gentle : easing.silk,
    }
    const beginArrival = () => {
      arrival.value = withTiming(1, arriving)
      if (!reduceMotion) travel.value = withTiming(0, arriving)
    }

    const timers: Array<ReturnType<typeof setTimeout>> = [
      setTimeout(() => setOutgoingStage(null), outMs),
      setTimeout(() => setArrived(true), beforeArrival + inMs),
    ]
    if (beforeArrival === 0) beginArrival()
    else timers.push(setTimeout(beginArrival, beforeArrival))

    return () => {
      for (const timer of timers) clearTimeout(timer)
    }
  }, [stage, reduceMotion, arrival, travel, departure])

  const stageStyle = useAnimatedStyle(() => {
    if (reduceMotion) {
      return { opacity: arrival.value }
    }
    return {
      opacity: arrival.value,
      transform: [{ translateY: travel.value }],
    }
  })

  const outgoingStyle = useAnimatedStyle(() => ({ opacity: departure.value }))

  return { renderedStage, outgoingStage, arrived, stageStyle, outgoingStyle }
}
