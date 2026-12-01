import { useId } from 'react'
import { View } from 'react-native'
import Animated, { type SharedValue } from 'react-native-reanimated'
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg'
import { useBeadDotAnimation } from './hooks/use-bead-dot-animation'
import { type BeadInvitation } from '../../hooks/use-bead-invitation'
import { dialGeometry } from '@tides/styleguide'
import { useTheme } from '@tides/ui/theme'

type BeadDotProps = {
  index: number
  beadCount: number
  scrub: SharedValue<number>
  isAimed: boolean
  tintCore: string | null
  tintHalo: string | null
  active: boolean
  invitation: BeadInvitation
}

const INACTIVE_DOT_SIZE = dialGeometry.restingBeadSize
const ACTIVE_DOT_SIZE = dialGeometry.selectedBeadSize
const HALO_SIZE = dialGeometry.haloSize
const HALO_R = HALO_SIZE / 2

export const BeadDot = ({
  index,
  beadCount,
  scrub,
  isAimed,
  tintCore,
  tintHalo,
  active,
  invitation,
}: BeadDotProps) => {
  const { colors, isLight: isLightTheme } = useTheme()
  const { dotOpacityStyle } = useBeadDotAnimation({
    index,
    beadCount,
    scrub,
    active,
    invitation,
  })

  const rawId = useId()
  const id = `b${rawId.replace(/[^a-zA-Z0-9]/g, '')}${index}`

  const isAimedActive = active && isAimed
  const showHalo = isAimedActive && !isLightTheme
  const dotSize = isAimedActive ? ACTIVE_DOT_SIZE : INACTIVE_DOT_SIZE
  const restInk = isLightTheme ? colors.text.secondary : colors.text.primary
  const dotFill = isAimedActive ? tintCore ?? restInk : restInk
  const haloColor = tintHalo ?? colors.text.primary

  return (
    <>
      {showHalo && (
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            width: HALO_SIZE,
            height: HALO_SIZE,
            left: -HALO_R,
            top: -HALO_R,
          }}
        >
          <Svg width={HALO_SIZE} height={HALO_SIZE}>
            <Defs>
              <RadialGradient
                id={`${id}-halo`}
                gradientUnits="userSpaceOnUse"
                cx={HALO_R}
                cy={HALO_R}
                r={HALO_R}
              >
                <Stop offset="0%" stopColor={haloColor} stopOpacity={dialGeometry.haloPeakOpacity} />
                <Stop offset="100%" stopColor={haloColor} stopOpacity={0} />
              </RadialGradient>
            </Defs>
            <Circle cx={HALO_R} cy={HALO_R} r={HALO_R} fill={`url(#${id}-halo)`} />
          </Svg>
        </View>
      )}
      <Animated.View
        pointerEvents="none"
        style={[
          {
            position: 'absolute',
            width: dotSize,
            height: dotSize,
            left: -dotSize / 2,
            top: -dotSize / 2,
            borderRadius: dotSize / 2,
            backgroundColor: dotFill,
          },
          dotOpacityStyle,
        ]}
      />
    </>
  )
}
