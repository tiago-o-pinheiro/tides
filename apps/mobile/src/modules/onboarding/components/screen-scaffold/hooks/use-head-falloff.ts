import {
  Extrapolation,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated'

const FULLY_DRAWN_AFTER = 12

export const useHeadFalloff = () => {
  const scrollY = useSharedValue(0)

  const onScroll = useAnimatedScrollHandler((event) => {
    scrollY.value = event.contentOffset.y
  })

  const headStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      scrollY.value,
      [0, FULLY_DRAWN_AFTER],
      [0, 1],
      Extrapolation.CLAMP,
    ),
  }))

  return { onScroll, headStyle } as const
}
