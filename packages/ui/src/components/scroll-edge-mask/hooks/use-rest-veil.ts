import {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  type SharedValue,
} from 'react-native-reanimated'
import { sizes } from '@tides/styleguide'

export const useRestVeil = (scrollY: SharedValue<number>, restUntil: number) =>
  useAnimatedStyle(() => ({
    opacity:
      1 -
      interpolate(
        scrollY.value,
        [restUntil, restUntil + sizes.scrollEdgeMask.activationDistance],
        [0, 1],
        Extrapolation.CLAMP,
      ),
  }))
