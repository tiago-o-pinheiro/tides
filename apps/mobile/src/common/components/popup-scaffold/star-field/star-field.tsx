import { StyleSheet } from 'react-native'
import Animated, { FadeIn } from 'react-native-reanimated'
import { delay, duration, easing } from '@tides/styleguide'
import { StarDustStar } from '../../star-dust'
import { useReduceMotion } from '../../../hooks/use-reduce-motion'
import { useTheme } from '@tides/ui/theme'

const MOOD_KEYS = ['tide', 'low', 'neutral', 'good', 'great'] as const

const STARS = [
  { x: 22, y: 12, r: 1.1, op: 0.3, dur: 5200, delay: 0 },
  { x: 78, y: 16, r: 0.9, op: 0.26, dur: 6400, delay: 900 },
  { x: 12, y: 30, r: 0.7, op: 0.22, dur: 5800, delay: 2100 },
  { x: 88, y: 34, r: 1.0, op: 0.28, dur: 4800, delay: 1300 },
  { x: 34, y: 44, r: 0.8, op: 0.2, dur: 7000, delay: 400 },
  { x: 66, y: 40, r: 0.7, op: 0.24, dur: 6000, delay: 2600 },
  { x: 8, y: 58, r: 0.9, op: 0.16, dur: 6800, delay: 1700 },
  { x: 92, y: 62, r: 0.8, op: 0.14, dur: 5600, delay: 3000 },
  { x: 18, y: 80, r: 0.7, op: 0.12, dur: 7200, delay: 800 },
  { x: 82, y: 76, r: 0.6, op: 0.12, dur: 6600, delay: 2300 },
] as const

type StarFieldProps = {
  moodIdx: 0 | 1 | 2 | 3 | 4
}

export const StarField = ({ moodIdx }: StarFieldProps) => {
  const { colors, isLight } = useTheme()
  const reduceMotion = useReduceMotion()
  const tint = colors.orb[MOOD_KEYS[moodIdx]].core
  if (isLight) return null

  const entering = reduceMotion
    ? FadeIn.duration(duration.normal)
    : FadeIn.duration(duration.background).easing(easing.gentle).delay(delay.reveal)

  return (
    <Animated.View
      entering={entering}
      style={StyleSheet.absoluteFill}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {STARS.map((star, index) => (
        <StarDustStar
          key={index}
          index={index}
          xPct={star.x}
          yPct={star.y}
          radius={star.r}
          baseOpacity={star.op}
          durationMs={star.dur}
          delayMs={star.delay}
          tint={tint}
        />
      ))}
    </Animated.View>
  )
}
