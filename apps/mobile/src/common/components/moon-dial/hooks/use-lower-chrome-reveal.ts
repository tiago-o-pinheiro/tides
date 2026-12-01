import { useEffect, useRef, useState } from 'react'
import {
  runOnJS,
  useAnimatedReaction,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated'
import { duration, easing } from '@tides/styleguide'

export const INTERACTIVE_OPACITY_THRESHOLD = 0.5

export const useLowerChromeReveal = (ready: boolean) => {
  const reducedMotion = useReducedMotion()
  const opacity = useSharedValue(ready ? 1 : 0)
  const wasReadyRef = useRef(ready)
  const [interactive, setInteractive] = useState(ready)
  const interactiveSafetyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const clearInteractiveSafetyTimer = () => {
    if (interactiveSafetyTimerRef.current === null) return
    clearTimeout(interactiveSafetyTimerRef.current)
    interactiveSafetyTimerRef.current = null
  }

  useAnimatedReaction(
    () => opacity.value,
    (next, previous) => {
      if (previous === null) return
      const crossedUp =
        previous < INTERACTIVE_OPACITY_THRESHOLD && next >= INTERACTIVE_OPACITY_THRESHOLD
      const crossedDown =
        previous >= INTERACTIVE_OPACITY_THRESHOLD && next < INTERACTIVE_OPACITY_THRESHOLD
      if (crossedUp) runOnJS(setInteractive)(true)
      if (crossedDown) runOnJS(setInteractive)(false)
    },
  )

  useEffect(() => {
    if (ready === wasReadyRef.current) return
    wasReadyRef.current = ready

    if (!ready) {
      clearInteractiveSafetyTimer()
      opacity.value = 0
      return
    }

    if (reducedMotion) {
      opacity.value = withTiming(1, { duration: duration.normal })
    } else {
      opacity.value = withDelay(
        duration.background,
        withTiming(1, { duration: duration.slow, easing: easing.gentle }),
      )
    }

    interactiveSafetyTimerRef.current = setTimeout(() => {
      interactiveSafetyTimerRef.current = null
      setInteractive(true)
    }, duration.background + duration.slow)
  }, [ready, reducedMotion, opacity])

  useEffect(() => clearInteractiveSafetyTimer, [])

  const containerStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }))

  return { containerStyle, interactive } as const
}
