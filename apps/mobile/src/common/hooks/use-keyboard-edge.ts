import { useEffect, useState } from 'react'
import { Keyboard, Platform, type KeyboardEvent } from 'react-native'
import { duration } from '@tides/styleguide'

export type KeyboardTiming = 'settled' | 'leading'

type KeyboardEdge = {
  keyboardHeight: number
  keyboardMs: number
}

const msOf = (event: KeyboardEvent | undefined): number =>
  event?.duration && event.duration > 0 ? event.duration : duration.slow

export const useKeyboardEdge = (timing: KeyboardTiming): KeyboardEdge => {
  const [edge, setEdge] = useState<KeyboardEdge>({ keyboardHeight: 0, keyboardMs: duration.slow })

  useEffect(() => {
    const leading = timing === 'leading' && Platform.OS === 'ios'
    const show = Keyboard.addListener(leading ? 'keyboardWillShow' : 'keyboardDidShow', (event) => {
      setEdge({ keyboardHeight: event.endCoordinates?.height ?? 0, keyboardMs: msOf(event) })
    })
    const hide = Keyboard.addListener(leading ? 'keyboardWillHide' : 'keyboardDidHide', (event) => {
      setEdge({ keyboardHeight: 0, keyboardMs: msOf(event) })
    })
    return () => {
      show.remove()
      hide.remove()
    }
  }, [timing])

  return edge
}
