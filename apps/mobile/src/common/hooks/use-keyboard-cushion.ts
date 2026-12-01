import { Platform } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useKeyboardEdge } from './use-keyboard-edge'

type KeyboardCushion = {
  cushion: number
  keyboardMs: number
}

export const useKeyboardCushion = (): KeyboardCushion => {
  const { keyboardHeight, keyboardMs } = useKeyboardEdge('leading')
  const insets = useSafeAreaInsets()
  const reportedHeightAlreadyExcludesTheBottomInset = Platform.OS === 'android'
  const bottomInsetCountedTwice = reportedHeightAlreadyExcludesTheBottomInset
    ? 0
    : insets.bottom

  return { cushion: Math.max(0, keyboardHeight - bottomInsetCountedTwice), keyboardMs }
}
