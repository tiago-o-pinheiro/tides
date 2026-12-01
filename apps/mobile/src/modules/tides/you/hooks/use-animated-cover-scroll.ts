import { useEffect, useState } from 'react'
import { runOnJS, useAnimatedReaction, useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated'

export const useAnimatedCoverScroll = (flipAt: number) => {
  const scrollY = useSharedValue(0)
  const flipOffset = useSharedValue(flipAt)
  const [isOverCover, setIsOverCover] = useState(true)

  useEffect(() => {
    flipOffset.value = flipAt
  }, [flipAt, flipOffset])

  const scrollHandler = useAnimatedScrollHandler((event) => {
    scrollY.value = event.contentOffset.y
  })

  useAnimatedReaction(
    () => scrollY.value < flipOffset.value,
    (over, previous) => {
      if (over !== previous) runOnJS(setIsOverCover)(over)
    },
  )

  return { scrollY, scrollHandler, isOverCover } as const
}
