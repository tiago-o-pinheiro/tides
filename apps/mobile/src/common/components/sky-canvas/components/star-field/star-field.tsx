import { StyleSheet } from 'react-native'
import Animated, { type SharedValue } from 'react-native-reanimated'
import { SKY_STARS } from '../../sky-canvas.constants'
import { SkyStar } from './components/sky-star'
import { useParallaxStyle } from './hooks/use-parallax-style'
import { useTheme } from '@tides/ui/theme'

type StarFieldProps = {
  scrollY: SharedValue<number>
  reduceMotion: boolean
}

export const StarField = ({ scrollY, reduceMotion }: StarFieldProps) => {
  const { isLight } = useTheme()
  const parallaxStyle = useParallaxStyle(scrollY, reduceMotion)
  if (isLight) return null

  return (
    <Animated.View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, parallaxStyle]}
    >
      {SKY_STARS.map((star, index) => (
        <SkyStar
          key={index}
          xPct={star.x}
          yPct={star.y}
          radius={star.r}
          baseOpacity={star.op}
          durationMs={star.dur}
          delayMs={star.delay}
          reduceMotion={reduceMotion}
        />
      ))}
    </Animated.View>
  )
}
