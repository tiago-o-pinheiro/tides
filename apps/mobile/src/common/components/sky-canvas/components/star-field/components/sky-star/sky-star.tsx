import Animated from 'react-native-reanimated'
import { useSkyTwinkle } from '../../../../../../hooks/use-sky-twinkle'
import { useTheme } from '@tides/ui/theme'

type SkyStarProps = {
  xPct: number
  yPct: number
  radius: number
  baseOpacity: number
  durationMs: number
  delayMs: number
  reduceMotion: boolean
}

export const SkyStar = ({
  xPct,
  yPct,
  radius,
  baseOpacity,
  durationMs,
  delayMs,
  reduceMotion,
}: SkyStarProps) => {
  const { colors } = useTheme()
  const { animatedStyle } = useSkyTwinkle({
    durationMs,
    delayMs,
    baseOpacity,
    reduceMotion,
  })

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: 'absolute',
          left: `${xPct}%`,
          top: `${yPct}%`,
          marginLeft: -radius,
          marginTop: -radius,
          width: radius * 2,
          height: radius * 2,
          borderRadius: radius,
          backgroundColor: colors.text.primary,
        },
        animatedStyle,
      ]}
    />
  )
}
