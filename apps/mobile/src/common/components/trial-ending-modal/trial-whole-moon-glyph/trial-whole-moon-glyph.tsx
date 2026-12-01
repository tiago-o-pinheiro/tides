import { useId } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, { FadeIn } from 'react-native-reanimated'
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg'
import { duration } from '@tides/styleguide'
import { useTheme } from '@tides/ui/theme'

const HALO_SIZE = 96
const GLYPH_SIZE = 48

const DISC_CX = 26
const DISC_CY = 26
const DISC_R = 21

const STROKE_WIDTH = 1

// The welcome's halo breathes; this one has come to rest. Sitting at the
// breath's midpoint makes the reduced-motion and full renderings identical.
const HALO_RESTING_OPACITY = 0.35

export const TrialWholeMoonGlyph = () => {
  const { colors } = useTheme()
  const rawId = useId()
  const id = `twm${rawId.replace(/[^a-zA-Z0-9]/g, '')}`

  return (
    <View style={styles.root} pointerEvents="none">
      <View style={styles.haloWrap}>
        <Animated.View entering={FadeIn.duration(duration.arrivalHalo)}>
          <Svg width={HALO_SIZE} height={HALO_SIZE} viewBox="0 0 96 96">
            <Defs>
              <RadialGradient id={`${id}-halo`} cx="50%" cy="50%" r="50%">
                <Stop offset="0%" stopColor={colors.moon.lit} stopOpacity={1} />
                <Stop offset="45%" stopColor={colors.moon.lit} stopOpacity={0.5} />
                <Stop offset="100%" stopColor={colors.moon.lit} stopOpacity={0} />
              </RadialGradient>
            </Defs>
            <Circle cx={48} cy={48} r={48} fill={`url(#${id}-halo)`} />
          </Svg>
        </Animated.View>
      </View>

      <View style={styles.glyph}>
        <Svg width={GLYPH_SIZE} height={GLYPH_SIZE} viewBox="0 0 52 52">
          <Circle
            cx={DISC_CX}
            cy={DISC_CY}
            r={DISC_R}
            fill="none"
            stroke={colors.sage.ink}
            strokeWidth={STROKE_WIDTH}
          />
        </Svg>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    width: HALO_SIZE,
    height: HALO_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  haloWrap: {
    position: 'absolute',
    width: HALO_SIZE,
    height: HALO_SIZE,
    opacity: HALO_RESTING_OPACITY,
  },
  glyph: {
    width: GLYPH_SIZE,
    height: GLYPH_SIZE,
  },
})
