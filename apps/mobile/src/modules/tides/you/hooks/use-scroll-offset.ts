import { type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native'
import { useSharedValue } from 'react-native-reanimated'

export const useScrollOffset = () => {
  const scrollY = useSharedValue(0)
  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>): void => {
    scrollY.value = event.nativeEvent.contentOffset.y
  }
  return { scrollY, handleScroll } as const
}
