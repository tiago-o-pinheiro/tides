import { useEffect, useRef, useState } from 'react'
import { runOnJS, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import { duration, easing, revealTranslateY } from '@tides/styleguide'
import { useReduceMotion } from '../../../../../../common/hooks/use-reduce-motion'

const ENTER = { duration: duration.slow, easing: easing.gentle }
const LEAVE = { duration: duration.background, easing: easing.gentle }

export const useSlipArrival = <State extends { kind: string }>(state: State) => {
  const reduceMotion = useReduceMotion()
  const [shownKind, setShownKind] = useState(state.kind)
  const [arrival, setArrival] = useState(0)
  const [leaving, setLeaving] = useState(false)
  const heldState = useRef(state)
  const targetKind = useRef(state.kind)
  const opacity = useSharedValue(1)
  const lift = useSharedValue(0)

  useEffect(() => {
    if (!leaving && state.kind === shownKind) heldState.current = state
  })

  useEffect(() => {
    targetKind.current = state.kind
    if (leaving || state.kind === shownKind) return
    const settle = () => {
      setLeaving(false)
      setShownKind(targetKind.current)
      setArrival((count) => count + 1)
    }
    if (shownKind === 'reading') {
      setLeaving(true)
      opacity.value = withTiming(0, LEAVE, (finished) => {
        if (finished) runOnJS(settle)()
      })
      return
    }
    opacity.value = 0
    settle()
  }, [state.kind, shownKind, leaving, opacity])

  useEffect(() => {
    if (arrival === 0) return
    opacity.value = 0
    lift.value = reduceMotion ? 0 : revealTranslateY
    opacity.value = withTiming(1, ENTER)
    if (!reduceMotion) lift.value = withTiming(0, ENTER)
  }, [arrival, reduceMotion, opacity, lift])

  const contentStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: lift.value }],
  }))

  const shown = !leaving && state.kind === shownKind ? state : heldState.current

  return { shown, arrival, contentStyle } as const
}
