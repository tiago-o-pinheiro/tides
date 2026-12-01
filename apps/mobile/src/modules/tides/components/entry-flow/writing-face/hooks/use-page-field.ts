import { useCallback, useEffect, useRef } from 'react'
import {
  type NativeSyntheticEvent,
  type ScrollView,
  type TextInput,
  type TextInputSelectionChangeEventData,
} from 'react-native'

const FOCUS_DELAY_MS = 80

export const usePageField = (noteLength: number, resting: boolean) => {
  const inputRef = useRef<TextInput>(null)
  const scrollRef = useRef<ScrollView>(null)
  const caretAtEnd = useRef(true)
  const lengthRef = useRef(noteLength)
  lengthRef.current = noteLength
  const restingRef = useRef(resting)
  restingRef.current = resting

  useEffect(() => {
    const timer = setTimeout(() => inputRef.current?.focus(), FOCUS_DELAY_MS)
    return () => clearTimeout(timer)
  }, [])

  const handleSelectionChange = useCallback(
    (event: NativeSyntheticEvent<TextInputSelectionChangeEventData>) => {
      caretAtEnd.current = event.nativeEvent.selection.end >= lengthRef.current
    },
    [],
  )

  const followCaret = useCallback(() => {
    if (restingRef.current) return
    if (caretAtEnd.current) scrollRef.current?.scrollToEnd({ animated: false })
  }, [])

  return { inputRef, scrollRef, handleSelectionChange, followCaret } as const
}
