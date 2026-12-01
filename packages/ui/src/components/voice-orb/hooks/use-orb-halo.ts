import { type SharedValue, useAnimatedStyle } from 'react-native-reanimated'
import { voiceMotion } from '@tides/styleguide'

export const useOrbHalo = (smoothed: SharedValue<number>, reduceMotion: boolean) =>
  useAnimatedStyle(() => ({
    opacity: voiceMotion.haloMin + (1 - voiceMotion.haloMin) * smoothed.value,
    transform: [{ scale: reduceMotion ? 1 : 1 + voiceMotion.haloSwell * smoothed.value }],
  }))
