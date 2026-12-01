import { useEffect } from 'react'
import {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import { duration, easing, type ColorPalette } from '@tides/styleguide'
import { useTheme } from '@tides/ui/theme'

type UseOptionEmphasisArgs = {
  selected: boolean
  anyChosen: boolean
}

const inkFor = ({ selected, anyChosen }: UseOptionEmphasisArgs, colors: ColorPalette): string => {
  if (selected) return colors.text.primary
  return anyChosen ? colors.text.tertiary : colors.text.secondary
}

export const useOptionEmphasis = (emphasis: UseOptionEmphasisArgs) => {
  const { selected } = emphasis
  const { colors } = useTheme()
  const target = inkFor(emphasis, colors)
  const ink = useSharedValue(target)
  const dot = useSharedValue(selected ? 1 : 0)

  useEffect(() => {
    const settle = { duration: duration.fast, easing: easing.gentle }
    ink.value = withTiming(target, settle)
    dot.value = withTiming(selected ? 1 : 0, settle)
  }, [target, selected, ink, dot])

  const inkStyle = useAnimatedStyle(() => ({ color: ink.value }))
  const dotStyle = useAnimatedStyle(() => ({ opacity: dot.value }))

  return { inkStyle, dotStyle } as const
}
