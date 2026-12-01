import { useCallback, useState } from 'react'
import { Platform } from 'react-native'

export const useCaretPlaceholder = (placeholder: string) => {
  const [focused, setFocused] = useState(false)

  const handleFocus = useCallback(() => setFocused(true), [])
  const handleBlur = useCallback(() => setFocused(false), [])

  const hidesPlaceholder = Platform.OS === 'android' && focused

  return {
    placeholder: hidesPlaceholder ? undefined : placeholder,
    handleFocus,
    handleBlur,
  } as const
}
