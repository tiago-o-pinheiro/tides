import { useAnimatedStyle, useDerivedValue, withTiming } from 'react-native-reanimated'
import { duration, easing, revealTranslateY } from '@tides/styleguide'

export const useAfterBodyReveal = (shown: boolean, reduceMotion: boolean) => {
  const progress = useDerivedValue(() =>
    withTiming(shown ? 1 : 0, {
      duration: reduceMotion ? duration.normal : duration.gentle,
      easing: easing.gentle,
    }),
  )

  return useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [
      { translateY: reduceMotion ? 0 : (1 - progress.value) * revealTranslateY },
    ],
  }))
}
