import { useEffect } from 'react'
import Animated, {
  type SharedValue,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import { duration, easing, orbGeometry, sizes } from '@tides/styleguide'
import { safeRadialRadius } from '../../lib/safe-radial-radius'
import { useOrbBreath } from './hooks/use-orb-breath'
import { useOrbHoldProgress } from './hooks/use-orb-hold-progress'
import { useOrbPalette } from './hooks/use-orb-palette'
import { OrbDisc } from './orb-disc'
import { OrbGlow } from './orb-glow'

type MoodOrbProps = {
  size?: number
  moodIdx?: 0 | 1 | 2 | 3 | 4 | null
  awake?: boolean
  tiltX?: number | SharedValue<number>
  glowing?: boolean
  glowProgress?: number | SharedValue<number>
  commitPulse?: number | SharedValue<number>
}

export const GLOW_SIZE_MUL = orbGeometry.glowSizeMultiplier
const DISC_INSET = orbGeometry.discInset

const OUTER_OPACITY_ASLEEP = 0.85
const OUTER_OPACITY_AWAKE = 1.0

const OUTER_BLOOM_SCALE = 0.04
const OUTER_PULSE_SCALE = 0.02

const OUTER_LIFT_PX = -10

export const MoodOrb = ({
  size: requestedSize = sizes.orb.default,
  moodIdx = 2,
  awake = true,
  tiltX = 0,
  glowing = false,
  glowProgress = 0,
  commitPulse = 0,
}: MoodOrbProps) => {
  const size = safeRadialRadius(requestedSize)
  const discSize = size - size * DISC_INSET * 2
  const glowSize = size * GLOW_SIZE_MUL

  const { palette, isSleeping } = useOrbPalette(moodIdx)
  const { reducedMotion, resolvedGlowProgress, resolvedCommitPulse } = useOrbHoldProgress({
    glowProgress,
    commitPulse,
  })
  const { discStyle, glowStyle } = useOrbBreath({
    isSleeping,
    glowing,
    glowProgress: resolvedGlowProgress,
  })

  const localTiltX = useSharedValue(0)
  useEffect(() => {
    if (typeof tiltX === 'number') {
      localTiltX.value = withTiming(tiltX, {
        duration: duration.gentle,
        easing: easing.gentle,
      })
    }
  }, [tiltX, localTiltX])
  const resolvedTiltX = useDerivedValue<number>(() => {
    if (typeof tiltX === 'number') return localTiltX.value
    return tiltX.value
  })

  const awakeOpacity = useSharedValue(
    awake ? OUTER_OPACITY_AWAKE : OUTER_OPACITY_ASLEEP,
  )
  useEffect(() => {
    awakeOpacity.value = withTiming(
      awake ? OUTER_OPACITY_AWAKE : OUTER_OPACITY_ASLEEP,
      { duration: duration.gentle, easing: easing.gentle },
    )
  }, [awake, awakeOpacity])

  const outerStyle = useAnimatedStyle(() => {
    const bloom = !reducedMotion
      ? 1 + resolvedGlowProgress.value * OUTER_BLOOM_SCALE
      : 1
    const pulse = !reducedMotion
      ? 1 + resolvedCommitPulse.value * OUTER_PULSE_SCALE
      : 1
    const lift = !reducedMotion
      ? resolvedGlowProgress.value * OUTER_LIFT_PX
      : 0
    return {
      transform: [
        { translateX: resolvedTiltX.value },
        { translateY: lift },
        { scale: bloom * pulse },
      ],
      opacity: awakeOpacity.value,
    }
  })

  return (
    <Animated.View
      style={[
        {
          width: glowSize,
          height: glowSize,
          alignItems: 'center',
          justifyContent: 'center',
        },
        outerStyle,
      ]}
    >
      <OrbGlow size={glowSize} color={palette.glow} animatedStyle={glowStyle} />
      <OrbDisc
        size={discSize}
        color={palette.core}
        showHighlight={!isSleeping}
        animatedStyle={discStyle}
      />
    </Animated.View>
  )
}
