import { useEffect, useRef, useState } from 'react'
import {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated'
import { duration, easing } from '@tides/styleguide'
import { useTheme } from '@tides/ui/theme'
import { hintOpacityFor } from '../styles'

export const useDialHintCrossfade = (text: string, emphasized: boolean) => {
  const reducedMotion = useReducedMotion()
  const { scheme } = useTheme()
  const hintOpacity = hintOpacityFor(scheme)
  const restOpacity = emphasized ? hintOpacity.emph : hintOpacity.rest
  const currentOpacity = useSharedValue(reducedMotion ? restOpacity : 0)
  const previousOpacity = useSharedValue(0)

  const [previousText, setPreviousText] = useState<string | null>(null)
  const lastTextRef = useRef<string>(text)
  const wasEmphasizedRef = useRef<boolean>(emphasized)

  useEffect(() => {
    if (lastTextRef.current === text) {
      if (!reducedMotion) {
        currentOpacity.value = withTiming(restOpacity, {
          duration: duration.gentle,
          easing: easing.gentle,
        })
      } else {
        currentOpacity.value = restOpacity
      }
      return
    }

    if (reducedMotion) {
      currentOpacity.value = restOpacity
      previousOpacity.value = 0
      setPreviousText(null)
      lastTextRef.current = text
      return
    }

    setPreviousText(lastTextRef.current)
    previousOpacity.value = hintOpacity.rest
    currentOpacity.value = 0

    previousOpacity.value = withTiming(0, {
      duration: duration.gentle,
      easing: easing.gentle,
    })
    currentOpacity.value = withTiming(restOpacity, {
      duration: duration.gentle,
      easing: easing.gentle,
    })

    lastTextRef.current = text

    const cleanup = setTimeout(() => setPreviousText(null), duration.gentle)
    return () => clearTimeout(cleanup)
  }, [text, reducedMotion, restOpacity, currentOpacity, previousOpacity])

  useEffect(() => {
    const justEmphasized = emphasized && !wasEmphasizedRef.current
    wasEmphasizedRef.current = emphasized
    if (!justEmphasized) return
    if (reducedMotion) {
      currentOpacity.value = hintOpacity.emph
      return
    }
    currentOpacity.value = withSequence(
      withTiming(hintOpacity.emphPeak, {
        duration: duration.gentle,
        easing: easing.gentle,
      }),
      withTiming(hintOpacity.emph, {
        duration: duration.slow,
        easing: easing.gentle,
      }),
    )
  }, [emphasized, reducedMotion, currentOpacity])

  const currentStyle = useAnimatedStyle(() => ({
    opacity: currentOpacity.value,
  }))
  const previousStyle = useAnimatedStyle(() => ({
    opacity: previousOpacity.value,
  }))

  return {
    previousText,
    currentStyle,
    previousStyle,
    showPrevious: previousText !== null,
  } as const
}
