import {
  type SharedValue,
  useAnimatedStyle,
} from 'react-native-reanimated'
import { PARALLAX_FACTOR } from '../../../sky-canvas.constants'

export const useParallaxStyle = (
  scrollY: SharedValue<number>,
  reduceMotion: boolean,
) =>
  useAnimatedStyle(() => {
    if (reduceMotion) return { transform: [{ translateY: 0 }] }
    return { transform: [{ translateY: -scrollY.value * PARALLAX_FACTOR }] }
  })
