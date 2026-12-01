import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg'
import { TIDE_LINE_VIEWBOX, voiceMotion } from '@tides/styleguide'
import { alpha } from '@tides/utils'
import { useTheme } from '../../../hooks/use-theme'
import { getAnimatedCircle } from '../lib/animated-svg'
import { useOrbTint } from '../hooks/use-orb-tint'
import { type VoiceOrbPhase } from '../hooks/use-voice-orb-frame'
import { styles } from './styles'

const DISC_CENTRE = TIDE_LINE_VIEWBOX / 2
const DISC_RADIUS = DISC_CENTRE - 0.5

type OrbDiscProps = {
  size: number
  phase: VoiceOrbPhase
  reduceMotion: boolean
}

export const OrbDisc = ({ size, phase, reduceMotion }: OrbDiscProps) => {
  const { colors } = useTheme()
  const AnimatedCircle = getAnimatedCircle()
  const tintProps = useOrbTint(phase, reduceMotion)

  return (
    <Svg width={size} height={size} viewBox={`0 0 ${TIDE_LINE_VIEWBOX} ${TIDE_LINE_VIEWBOX}`} style={styles.disc} pointerEvents="none">
      <Defs>
        <RadialGradient id="voiceHighlight" cx="38%" cy="30%" r="60%">
          <Stop offset="0" stopColor={colors.text.primary} stopOpacity={voiceMotion.highlightAlpha} />
          <Stop offset="1" stopColor={colors.text.primary} stopOpacity={0} />
        </RadialGradient>
        <RadialGradient id="voiceShade" cx="50%" cy="50%" r="50%">
          <Stop offset="0.6" stopColor={colors.background.base} stopOpacity={0} />
          <Stop offset="1" stopColor={colors.background.base} stopOpacity={voiceMotion.shadeAlpha} />
        </RadialGradient>
      </Defs>
      <AnimatedCircle cx={DISC_CENTRE} cy={DISC_CENTRE} r={DISC_RADIUS} animatedProps={tintProps} />
      <Circle cx={DISC_CENTRE} cy={DISC_CENTRE} r={DISC_RADIUS} fill="url(#voiceHighlight)" />
      <Circle cx={DISC_CENTRE} cy={DISC_CENTRE} r={DISC_RADIUS} fill="url(#voiceShade)" />
      <Circle
        cx={DISC_CENTRE}
        cy={DISC_CENTRE}
        r={DISC_RADIUS}
        fill="none"
        stroke={alpha(colors.text.primary, voiceMotion.edgeAlpha)}
        strokeWidth={(1 * TIDE_LINE_VIEWBOX) / size}
      />
    </Svg>
  )
}
