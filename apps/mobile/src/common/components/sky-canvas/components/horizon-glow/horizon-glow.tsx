import { StyleSheet } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import type { TimeOfDay } from '@tides/astro'
import {
  HORIZON_HEIGHT_RATIO,
  HORIZON_OPACITY,
} from '../../sky-canvas.constants'
import { useTheme } from '@tides/ui/theme'

type HorizonGlowProps = {
  timeOfDay: TimeOfDay
}

export const HorizonGlow = ({ timeOfDay }: HorizonGlowProps) => {
  const { colors } = useTheme()
  const tint = colors.atmosphere[timeOfDay].a

  return (
    <LinearGradient
      colors={[colors.transparent, tint]}
      style={styles.glow}
      pointerEvents="none"
    />
  )
}

const styles = StyleSheet.create({
  glow: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: HORIZON_HEIGHT_RATIO,
    opacity: HORIZON_OPACITY,
  },
})
