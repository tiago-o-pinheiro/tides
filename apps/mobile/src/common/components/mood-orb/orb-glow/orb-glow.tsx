import { useId } from 'react'
import Animated from 'react-native-reanimated'
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg'
import { safeRadialRadius } from '../../../lib/safe-radial-radius'
import { orbGeometry } from '@tides/styleguide'
import { useTheme } from '@tides/ui/theme'

type OrbGlowProps = {
  size: number
  color: string
  animatedStyle: object
}

const asPercentStops = (stops: typeof orbGeometry.glow.darkStops) =>
  stops.map(([offsetPercent, opacity]) => [`${offsetPercent}%`, opacity] as const)

const DARK_GLOW_STOPS = asPercentStops(orbGeometry.glow.darkStops)
const LIGHT_GLOW_STOPS = asPercentStops(orbGeometry.glow.lightStops)

export const OrbGlow = ({ size, color, animatedStyle }: OrbGlowProps) => {
  const { isLight } = useTheme()
  const gradientId = `o${useId().replace(/[^a-zA-Z0-9]/g, '')}-glow`
  const stops = isLight ? LIGHT_GLOW_STOPS : DARK_GLOW_STOPS

  return (
    <Animated.View
      pointerEvents="none"
      style={[{ position: 'absolute', left: 0, top: 0, width: size, height: size }, animatedStyle]}
    >
      <Svg width={size} height={size}>
        <Defs>
          <RadialGradient
            id={gradientId}
            gradientUnits="userSpaceOnUse"
            cx={size / 2}
            cy={size / 2}
            r={safeRadialRadius(size / 2)}
          >
            {stops.map(([offset, opacity]) => (
              <Stop key={offset} offset={offset} stopColor={color} stopOpacity={opacity} />
            ))}
          </RadialGradient>
        </Defs>
        <Rect width={size} height={size} fill={`url(#${gradientId})`} />
      </Svg>
    </Animated.View>
  )
}
