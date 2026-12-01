import {
  type SharedValue,
  useAnimatedStyle,
} from 'react-native-reanimated'
import {
  composeInvitationLift,
  type BeadInvitation,
} from '../../../hooks/use-bead-invitation'
import { dialGeometry } from '@tides/styleguide'
import { byScheme, useTheme } from '@tides/ui/theme'

type Options = {
  index: number
  beadCount: number
  scrub: SharedValue<number>
  active: boolean
  invitation: BeadInvitation
}

const minDotOpacityFor = byScheme((_colors, scheme) => (scheme === 'light' ? dialGeometry.beadOpacity.light.floor : dialGeometry.beadOpacity.dark.floor))
const DISTANCE_FALLOFF = dialGeometry.distanceFalloff

const coldRestOpacityFor = byScheme((_colors, scheme) => (scheme === 'light' ? dialGeometry.beadOpacity.light.coldRest : dialGeometry.beadOpacity.dark.coldRest))

export const useBeadDotAnimation = ({
  index,
  beadCount,
  scrub,
  active,
  invitation,
}: Options) => {
  const { scheme } = useTheme()
  const COLD_REST_OPACITY = coldRestOpacityFor(scheme)
  const MIN_DOT_OPACITY = minDotOpacityFor(scheme)
  const { phase, invited, reduceMotion } = invitation

  const dotOpacityStyle = useAnimatedStyle(() => {
    const base = active
      ? Math.max(MIN_DOT_OPACITY, 1 - Math.abs(scrub.value - index) * DISTANCE_FALLOFF)
      : COLD_REST_OPACITY
    const lift = composeInvitationLift(
      index,
      beadCount,
      phase.value,
      invited.value,
      reduceMotion,
    )
    return { opacity: Math.min(1, base + lift) }
  })

  return { dotOpacityStyle } as const
}
