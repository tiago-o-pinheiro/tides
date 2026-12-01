import { useLayoutEffect, useRef } from 'react'
import {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import { duration, easing } from '@tides/styleguide'

const DIP_FLOOR = 0.12
const DIAL_WORD_RISE = 4

export const useDialWordCrossfade = (word: string, holding: boolean) => {
  const reducedMotion = useReducedMotion()
  const currentOpacity = useSharedValue(reducedMotion || word === '' ? 1 : 0)
  const currentTranslateY = useSharedValue(0)
  const lastWordRef = useRef<string>(word)

  useLayoutEffect(() => {
    if (lastWordRef.current === word) {
      if (!reducedMotion) {
        currentOpacity.value = withTiming(1, {
          duration: duration.gentle,
          easing: easing.gentle,
        })
      } else {
        currentOpacity.value = 1
      }
      currentTranslateY.value = 0
      return
    }

    if (reducedMotion || holding) {
      currentOpacity.value = 1
      currentTranslateY.value = 0
      lastWordRef.current = word
      return
    }

    lastWordRef.current = word

    currentOpacity.value = DIP_FLOOR
    currentTranslateY.value = DIAL_WORD_RISE

    currentOpacity.value = withTiming(1, {
      duration: duration.gentle,
      easing: easing.gentle,
    })
    currentTranslateY.value = withTiming(0, {
      duration: duration.gentle,
      easing: easing.gentle,
    })
  }, [word, reducedMotion, holding, currentOpacity, currentTranslateY])

  const wordStyle = useAnimatedStyle(() => ({
    opacity: currentOpacity.value,
    transform: [{ translateY: currentTranslateY.value }],
  }))

  return {
    renderedWord: word,
    wordStyle,
  } as const
}
