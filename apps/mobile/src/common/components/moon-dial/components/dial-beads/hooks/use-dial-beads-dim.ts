import {
  interpolate,
  type SharedValue,
  useAnimatedStyle,
} from 'react-native-reanimated'

type Options = {
  holdProgress: SharedValue<number>
}

const REST_OPACITY = 1
const HOLDING_OPACITY = 0.35

export const useDialBeadsDim = ({ holdProgress }: Options) => {
  const animatedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      holdProgress.value,
      [0, 1],
      [REST_OPACITY, HOLDING_OPACITY],
    ),
  }))
  return { animatedStyle } as const
}
