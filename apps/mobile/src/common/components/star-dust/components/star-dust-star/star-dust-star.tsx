import { useId } from 'react'
import Animated from 'react-native-reanimated'
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg'
import { useTheme } from '@tides/ui/theme'
import { safeRadialRadius } from '../../../../lib/safe-radial-radius'
import { useStarTwinkle } from './hooks/use-star-twinkle'

type StarDustStarProps = {
  index: number
  xPct: number
  yPct: number
  radius: number
  baseOpacity: number
  durationMs: number
  delayMs: number
  tint?: string
}

const TWINKLE_REFERENCE_OPACITY = 0.42

const HALO_RADIUS_MUL = 3

export const StarDustStar = ({
  index,
  xPct,
  yPct,
  radius,
  baseOpacity,
  durationMs,
  delayMs,
  tint: tintOverride,
}: StarDustStarProps) => {
  const { colors } = useTheme()
  const tint = tintOverride ?? colors.orb.star
  const { animatedStyle } = useStarTwinkle({
    durationMs,
    delayMs,
    baseOpacity,
    referenceOpacity: TWINKLE_REFERENCE_OPACITY,
  })

  const rawId = useId()
  const id = `s${rawId.replace(/[^a-zA-Z0-9]/g, '')}${index}`

  const coreRadius = safeRadialRadius(radius)
  const haloRadius = coreRadius * HALO_RADIUS_MUL
  const haloSize = haloRadius * 2

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: 'absolute',
          left: `${xPct}%`,
          top: `${yPct}%`,
          marginLeft: -haloRadius,
          marginTop: -haloRadius,
          width: haloSize,
          height: haloSize,
          alignItems: 'center',
          justifyContent: 'center',
        },
        animatedStyle,
      ]}
    >
      <Svg width={haloSize} height={haloSize}>
        <Defs>
          <RadialGradient
            id={`${id}-halo`}
            gradientUnits="userSpaceOnUse"
            cx={haloRadius}
            cy={haloRadius}
            r={haloRadius}
          >
            <Stop
              offset="0%"
              stopColor={tint}
              stopOpacity={baseOpacity * 0.4}
            />
            <Stop
              offset="100%"
              stopColor={tint}
              stopOpacity={0}
            />
          </RadialGradient>
          <RadialGradient
            id={`${id}-core`}
            gradientUnits="userSpaceOnUse"
            cx={haloRadius}
            cy={haloRadius}
            r={coreRadius}
          >
            <Stop
              offset="0%"
              stopColor={tint}
              stopOpacity={1}
            />
            <Stop
              offset="55%"
              stopColor={tint}
              stopOpacity={0.5}
            />
            <Stop
              offset="100%"
              stopColor={tint}
              stopOpacity={0}
            />
          </RadialGradient>
        </Defs>
        <Circle
          cx={haloRadius}
          cy={haloRadius}
          r={haloRadius}
          fill={`url(#${id}-halo)`}
        />
        <Circle
          cx={haloRadius}
          cy={haloRadius}
          r={coreRadius}
          fill={`url(#${id}-core)`}
        />
      </Svg>
    </Animated.View>
  )
}
