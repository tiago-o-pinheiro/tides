import { useEffect, useRef } from 'react'
import { Keyboard, TextInput, type View } from 'react-native'
import { useSharedValue } from 'react-native-reanimated'

const POLL_MS = 250

type UseFocusWithinArgs = {
  onFocused: () => void
}

export const useFocusWithin = ({ onFocused }: UseFocusWithinArgs) => {
  const rowRef = useRef<View>(null)
  const isFocused = useSharedValue(0)
  const onFocusedRef = useRef(onFocused)

  useEffect(() => {
    onFocusedRef.current = onFocused
  }, [onFocused])

  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | null = null

    const settle = (within: boolean): void => {
      const was = isFocused.value === 1
      isFocused.value = within ? 1 : 0
      if (within && !was) onFocusedRef.current()
    }

    const check = (): void => {
      const input = TextInput.State.currentlyFocusedInput()
      const row = rowRef.current
      if (input === null || input === undefined || row === null) {
        settle(false)
        return
      }
      input.measureLayout(
        row,
        () => settle(true),
        () => settle(false),
      )
    }

    const stop = (): void => {
      if (timer !== null) clearInterval(timer)
      timer = null
      settle(false)
    }

    const start = (): void => {
      check()
      if (timer === null) timer = setInterval(check, POLL_MS)
    }

    const showSubscription = Keyboard.addListener('keyboardDidShow', start)
    const hideSubscription = Keyboard.addListener('keyboardDidHide', stop)
    return () => {
      showSubscription.remove()
      hideSubscription.remove()
      if (timer !== null) clearInterval(timer)
    }
  }, [isFocused])

  return { rowRef, isFocused } as const
}
