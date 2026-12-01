import { Pressable } from 'react-native'
import Animated from 'react-native-reanimated'

const createAnimatedPressable = () => Animated.createAnimatedComponent(Pressable)

let animatedPressable: ReturnType<typeof createAnimatedPressable> | null = null

export const getAnimatedPressable = () => {
  animatedPressable ??= createAnimatedPressable()
  return animatedPressable
}
