import Svg, { Circle, Defs, Mask, Rect } from 'react-native-svg'
import { useTheme } from '../../theme'

const VIEWBOX = 40
const RING_CENTER = VIEWBOX / 2
const RING_RADIUS = 14
const SHADOW_CENTER_X = 14
const RING_STROKE_WIDTH = 0.75

type MoonCrescentGlyphProps = {
  size: number
  maskId: string
  ringColor: string
}

export const MoonCrescentGlyph = ({ size, maskId, ringColor }: MoonCrescentGlyphProps) => {
  const { colors } = useTheme()
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${VIEWBOX} ${VIEWBOX}`}>
      <Defs>
        <Mask id={maskId}>
          <Rect width={VIEWBOX} height={VIEWBOX} fill="white" />
          <Circle cx={SHADOW_CENTER_X} cy={RING_CENTER} r={RING_RADIUS} fill="black" />
        </Mask>
      </Defs>
      <Circle
        cx={RING_CENTER}
        cy={RING_CENTER}
        r={RING_RADIUS}
        fill="none"
        stroke={ringColor}
        strokeWidth={RING_STROKE_WIDTH}
      />
      <Circle
        cx={RING_CENTER}
        cy={RING_CENTER}
        r={RING_RADIUS}
        fill={colors.sage.ink}
        mask={`url(#${maskId})`}
      />
    </Svg>
  )
}
