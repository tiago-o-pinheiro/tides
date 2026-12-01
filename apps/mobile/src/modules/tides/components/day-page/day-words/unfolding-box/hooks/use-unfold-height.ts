import { useCallback, useState } from 'react'
import { type LayoutChangeEvent } from 'react-native'
import { useAnimatedStyle, type SharedValue } from 'react-native-reanimated'

type UseUnfoldHeightArgs = {
  progress: SharedValue<number>
  unfolding: boolean
  openHeight: number | null
}

export const useUnfoldHeight = ({ progress, unfolding, openHeight }: UseUnfoldHeightArgs) => {
  const [foldedHeight, setFoldedHeight] = useState<number | null>(null)

  const handleLayout = useCallback(
    (event: LayoutChangeEvent) => {
      if (unfolding) return
      const { height } = event.nativeEvent.layout
      setFoldedHeight((current) => (current === height ? current : height))
    },
    [unfolding],
  )

  const from = foldedHeight ?? 0
  const to = openHeight ?? from
  const growingStyle = useAnimatedStyle(() => ({
    height: from + (to - from) * progress.value,
  }))

  const heightStyle =
    unfolding && foldedHeight !== null && openHeight !== null
      ? [{ height: foldedHeight }, growingStyle]
      : null

  return { handleLayout, heightStyle } as const
}
