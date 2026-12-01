import {
  type SharedValue,
  useAnimatedStyle,
} from 'react-native-reanimated'

type Options = {
  holdProgress: SharedValue<number>
  live: boolean
}

const HOLD_OPACITY_MUL = 0.45
const HOLD_TRANSLATE_Y_MUL = 6

export const useDialWordHold = ({ holdProgress, live }: Options) => {
  const holdDimStyle = useAnimatedStyle(() => {
    if (!live) return { opacity: 0, transform: [{ translateY: 0 }] }
    return {
      opacity: 1 - holdProgress.value * HOLD_OPACITY_MUL,
      transform: [{ translateY: -holdProgress.value * HOLD_TRANSLATE_Y_MUL }],
    }
  })
  return { holdDimStyle } as const
}
