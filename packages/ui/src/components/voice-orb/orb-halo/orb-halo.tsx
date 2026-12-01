import Animated, { type SharedValue } from 'react-native-reanimated'
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg'
import { voiceMotion } from '@tides/styleguide'
import { useTheme } from '../../../hooks/use-theme'
import { useOrbHalo } from '../hooks/use-orb-halo'
import { styles } from './styles'

type OrbHaloProps = {
  size: number
  haloScale: number
  smoothed: SharedValue<number>
  reduceMotion: boolean
}

export const OrbHalo = ({ size, haloScale, smoothed, reduceMotion }: OrbHaloProps) => {
  const { colors } = useTheme()
  const haloStyle = useOrbHalo(smoothed, reduceMotion)
  const haloSize = size * haloScale

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.halo, { width: haloSize, height: haloSize, left: (size - haloSize) / 2, top: (size - haloSize) / 2 }, haloStyle]}
    >
      <Svg width={haloSize} height={haloSize} viewBox="0 0 100 100">
        <Defs>
          <RadialGradient id="voiceHalo" cx="50" cy="50" r="50" gradientUnits="userSpaceOnUse">
            <Stop offset="0.55" stopColor={colors.sage.hue} stopOpacity={voiceMotion.haloPeak} />
            <Stop offset="1" stopColor={colors.sage.hue} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle cx="50" cy="50" r="50" fill="url(#voiceHalo)" />
      </Svg>
    </Animated.View>
  )
}
