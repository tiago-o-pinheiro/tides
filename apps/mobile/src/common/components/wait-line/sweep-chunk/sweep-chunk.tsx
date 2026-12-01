import Animated, {
  interpolateColor,
  useAnimatedStyle,
  type SharedValue,
} from 'react-native-reanimated'
import { opacity } from '@tides/styleguide'
import { alpha } from '@tides/utils'
import { alphaAt } from '../lib/sweep-alpha'
import { byScheme, useTheme } from '@tides/ui/theme'

type SweepChunkProps = {
  text: string
  u: number
  phase: SharedValue<number>
}

const ALPHA_RANGE = [opacity.wait.floor, opacity.wait.peak]
const inkRangeFor = byScheme((colors) => [
  alpha(colors.text.primary, opacity.wait.floor),
  alpha(colors.text.primary, opacity.wait.peak),
])

export const SweepChunk = ({ text, u, phase }: SweepChunkProps) => {
  const { scheme } = useTheme()
  const INK_RANGE = inkRangeFor(scheme)
  const animatedStyle = useAnimatedStyle(() => ({
    color: interpolateColor(alphaAt(u, phase.value), ALPHA_RANGE, INK_RANGE),
  }))

  return (
    <Animated.Text
      style={animatedStyle}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {text}
    </Animated.Text>
  )
}
