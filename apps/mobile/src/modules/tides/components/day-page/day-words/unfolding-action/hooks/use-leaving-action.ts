import { useCallback, useState } from 'react'
import { type LayoutChangeEvent } from 'react-native'
import { useAnimatedStyle, type SharedValue } from 'react-native-reanimated'
import { wordsUnfold } from '@tides/styleguide'

type UseLeavingActionArgs = {
  progress: SharedValue<number>
  leaving: boolean
}

const ACTION_FADE_END = wordsUnfold.actionFadeEnd

export const useLeavingAction = ({ progress, leaving }: UseLeavingActionArgs) => {
  const [restingTop, setRestingTop] = useState<number | null>(null)

  const handleLayout = useCallback(
    (event: LayoutChangeEvent) => {
      if (leaving) return
      const { y } = event.nativeEvent.layout
      setRestingTop((current) => (current === y ? current : y))
    },
    [leaving],
  )

  const fadeStyle = useAnimatedStyle(() => ({
    opacity: Math.max(0, 1 - progress.value / ACTION_FADE_END),
  }))

  return { handleLayout, restingTop, fadeStyle } as const
}
