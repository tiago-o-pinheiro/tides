import { useCallback } from 'react'
import { type LayoutChangeEvent } from 'react-native'
import { useSharedValue } from 'react-native-reanimated'

export const useMeasuredHeight = () => {
  const height = useSharedValue(0)

  const handleLayout = useCallback(
    (event: LayoutChangeEvent) => {
      height.value = event.nativeEvent.layout.height
    },
    [height],
  )

  return { height, handleLayout } as const
}
