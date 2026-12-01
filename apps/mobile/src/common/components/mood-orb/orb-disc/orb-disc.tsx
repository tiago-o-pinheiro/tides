import { useId } from 'react'
import { View } from 'react-native'
import Animated from 'react-native-reanimated'
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg'
import { safeRadialRadius } from '../../../lib/safe-radial-radius'
import { orbGeometry } from '@tides/styleguide'
import { useTheme } from '@tides/ui/theme'

type OrbDiscProps = {
  size: number
  color: string
  showHighlight: boolean
  animatedStyle: object
}

const SHADE_STOPS = orbGeometry.shade.stops.map(
  ([offsetPercent, opacity]) => [`${offsetPercent}%`, opacity] as const,
)

const SHADE_CENTRE_X = orbGeometry.shade.centreX
const SHADE_CENTRE_Y = orbGeometry.shade.centreY
const SHADE_RADIUS = orbGeometry.shade.radius

const HIGHLIGHT_TOP = orbGeometry.highlight.top
const HIGHLIGHT_LEFT = orbGeometry.highlight.left
const HIGHLIGHT_WIDTH = orbGeometry.highlight.width
const HIGHLIGHT_HEIGHT = orbGeometry.highlight.height
const HIGHLIGHT_PEAK_OPACITY = orbGeometry.highlight.peakOpacity
const HIGHLIGHT_FADE_OFFSET = `${orbGeometry.highlight.fadeOffsetPercent}%`

export const OrbDisc = ({ size, color, showHighlight, animatedStyle }: OrbDiscProps) => {
  const { colors } = useTheme()
  const idBase = `o${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const canvasSize = Math.ceil(size) + 1
  const highlightWidth = size * HIGHLIGHT_WIDTH
  const highlightHeight = size * HIGHLIGHT_HEIGHT

  return (
    <Animated.View
      style={[
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          overflow: 'hidden',
        },
        animatedStyle,
      ]}
    >
      <Svg width={canvasSize} height={canvasSize}>
        <Defs>
          <RadialGradient
            id={`${idBase}-disc`}
            gradientUnits="userSpaceOnUse"
            cx={size * SHADE_CENTRE_X}
            cy={size * SHADE_CENTRE_Y}
            r={safeRadialRadius(size * SHADE_RADIUS)}
          >
            {SHADE_STOPS.map(([offset, opacity]) => (
              <Stop key={offset} offset={offset} stopColor={colors.orb.shadow} stopOpacity={opacity} />
            ))}
          </RadialGradient>
        </Defs>
        <Rect width={canvasSize} height={canvasSize} fill={color} />
        <Rect width={canvasSize} height={canvasSize} fill={`url(#${idBase}-disc)`} />
      </Svg>

      {showHighlight ? (
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: size * HIGHLIGHT_TOP,
            left: size * HIGHLIGHT_LEFT,
            width: highlightWidth,
            height: highlightHeight,
            borderRadius: highlightWidth / 2,
            overflow: 'hidden',
          }}
        >
          <Svg width={highlightWidth} height={highlightHeight}>
            <Defs>
              <RadialGradient
                id={`${idBase}-hl`}
                gradientUnits="userSpaceOnUse"
                cx={highlightWidth / 2}
                cy={highlightHeight / 2}
                rx={safeRadialRadius(highlightWidth / 2)}
                ry={safeRadialRadius(highlightHeight / 2)}
              >
                <Stop offset="0%" stopColor={colors.sheen} stopOpacity={HIGHLIGHT_PEAK_OPACITY} />
                <Stop offset={HIGHLIGHT_FADE_OFFSET} stopColor={colors.sheen} stopOpacity={0} />
              </RadialGradient>
            </Defs>
            <Rect width={highlightWidth} height={highlightHeight} fill={`url(#${idBase}-hl)`} />
          </Svg>
        </View>
      ) : null}
    </Animated.View>
  )
}
