import { useEffect, type RefObject } from 'react'
import { type TextInput } from 'react-native'

export const useFocusOnToken = (inputRef: RefObject<TextInput | null>, token: number): void => {
  useEffect(() => {
    if (token > 0) inputRef.current?.focus()
  }, [token, inputRef])
}
