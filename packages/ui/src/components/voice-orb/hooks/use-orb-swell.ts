import { type SharedValue, useAnimatedStyle } from 'react-native-reanimated'
import { voiceMotion } from '@tides/styleguide'

export const useOrbSwell = (smoothed: SharedValue<number>, reduceMotion: boolean) =>
  useAnimatedStyle(() => ({
    transform: [{ scale: reduceMotion ? 1 : 1 + voiceMotion.bodySwell * smoothed.value }],
  }))
