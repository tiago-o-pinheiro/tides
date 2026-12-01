import { useId } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated from 'react-native-reanimated'
import Svg, { Circle, Defs, Path, RadialGradient, Stop } from 'react-native-svg'
import { useHaloBreath } from '../../../hooks/use-halo-breath'
import { byScheme, useTheme } from '@tides/ui/theme'

const HALO_SIZE = 160
const GLYPH_SIZE = 80

const DISC_CX = 26
const DISC_CY = 26
const DISC_R = 21

const TERMINATOR_PATH = 'M26 5 A 13 21 0 0 0 26 47'

const STROKE_WIDTH = 1
const strokeColorFor = byScheme((colors) => colors.sage.ink)

export const TrialCrescentGlyph = () => {
  const { colors, scheme } = useTheme()
  const STROKE_COLOR = strokeColorFor(scheme)
  const rawId = useId()
  const id = `tcg${rawId.replace(/[^a-zA-Z0-9]/g, '')}`
  const { haloStyle } = useHaloBreath()

  return (
    <View style={styles.root} pointerEvents="none">
      <Animated.View style={[styles.haloWrap, haloStyle]}>
        <Svg width={HALO_SIZE} height={HALO_SIZE} viewBox="0 0 160 160">
          <Defs>
            <RadialGradient id={`${id}-halo`} cx="50%" cy="50%" r="50%">
              <Stop offset="0%" stopColor={colors.moon.lit} stopOpacity={1} />
              <Stop offset="45%" stopColor={colors.moon.lit} stopOpacity={0.5} />
              <Stop offset="100%" stopColor={colors.moon.lit} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Circle cx={80} cy={80} r={80} fill={`url(#${id}-halo)`} />
        </Svg>
      </Animated.View>

      <View style={styles.glyph}>
        <Svg width={GLYPH_SIZE} height={GLYPH_SIZE} viewBox="0 0 52 52">
          <Circle
            cx={DISC_CX}
            cy={DISC_CY}
            r={DISC_R}
            fill="none"
            stroke={STROKE_COLOR}
            strokeWidth={STROKE_WIDTH}
          />
          <Path d={TERMINATOR_PATH} fill="none" stroke={STROKE_COLOR} strokeWidth={STROKE_WIDTH} />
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
  },
  glyph: {
    width: GLYPH_SIZE,
    height: GLYPH_SIZE,
  },
})
