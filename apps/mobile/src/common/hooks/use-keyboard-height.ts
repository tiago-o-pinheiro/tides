import { useEffect, useState } from 'react'
import { Keyboard, Platform } from 'react-native'


type UseKeyboardHeightReturn = {
  keyboardHeight: number
  keyboardOpen: boolean
}

export const useKeyboardHeight = (): UseKeyboardHeightReturn => {
  const [keyboardHeight, setKeyboardHeight] = useState(0)

  useEffect(() => {
    const showEvent =
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow'
    const hideEvent =
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide'
    const show = Keyboard.addListener(showEvent, (event) => {
      const height = event?.endCoordinates?.height ?? 0
      setKeyboardHeight(height)
    })
    const hide = Keyboard.addListener(hideEvent, () => setKeyboardHeight(0))
    return () => {
      show.remove()
      hide.remove()
    }
  }, [])

  return { keyboardHeight, keyboardOpen: keyboardHeight > 0 } as const
}
