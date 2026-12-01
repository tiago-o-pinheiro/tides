import { View } from 'react-native'
import Animated, { useAnimatedStyle } from 'react-native-reanimated'
import { useHoldInvitation } from './hooks/use-hold-invitation'
import { styles } from './styles'
import { useTheme } from '@tides/ui/theme'

const RING_TRAVEL_PX = 14
const RING_PEAK_OPACITY = 0.34
const RING_REDUCED_OFFSET_PX = 8

type HoldInvitationRingProps = {
  orbSize: number
  value: number | null
  holding: boolean
}

export const HoldInvitationRing = ({
  orbSize,
  value,
  holding,
}: HoldInvitationRingProps) => {
  const { colors } = useTheme()
  const { travel, visible, reducedMotion } = useHoldInvitation({ value, holding })

  const animatedStyle = useAnimatedStyle(() => {
    const diameter = orbSize + travel.value * RING_TRAVEL_PX * 2
    return {
      width: diameter,
      height: diameter,
      borderRadius: diameter / 2,
      opacity: visible ? RING_PEAK_OPACITY * (1 - travel.value) : 0,
    }
  })

  if (!visible) return null

  if (reducedMotion) {
    const diameter = orbSize + RING_REDUCED_OFFSET_PX * 2
    return (
      <View
        pointerEvents="none"
        style={[
          styles.ring,
          {
            width: diameter,
            height: diameter,
            borderRadius: diameter / 2,
            borderColor: colors.sage.soft,
          },
        ]}
      />
    )
  }

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.ring, { borderColor: colors.sage.hue }, animatedStyle]}
    />
  )
}
