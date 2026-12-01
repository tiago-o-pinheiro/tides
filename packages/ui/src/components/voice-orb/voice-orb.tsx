import { View } from 'react-native'
import * as Haptics from 'expo-haptics'
import Svg, { G } from 'react-native-svg'
import Animated, { type SharedValue } from 'react-native-reanimated'
import {
  TIDE_LINES,
  TIDE_LINE_VIEWBOX,
  natalWheelBy,
  sizes,
  tideLineDotRadius,
  tideLinePenWidth,
} from '@tides/styleguide'
import { alpha } from '@tides/utils'
import { Pressable } from '../pressable'
import { useReduceMotion } from '../../hooks/use-reduce-motion'
import { useTheme } from '../../hooks/use-theme'
import { useVoiceOrbFrame, type VoiceOrbPhase } from './hooks/use-voice-orb-frame'
import { useOrbSwell } from './hooks/use-orb-swell'
import { OrbDisc } from './orb-disc'
import { OrbDots } from './orb-dots'
import { OrbHalo } from './orb-halo'
import { OrbLine, type OrbLineMode } from './orb-line'
import { stylesFor } from './styles'

export type { VoiceOrbPhase }

const LINES_LIFT = -5

type VoiceOrbProps = {
  phase: VoiceOrbPhase
  level: SharedValue<number>
  onPress: () => void
  accessibilityLabel: string
  size?: number
  lineMode?: Exclude<OrbLineMode, 'static'>
}

export const VoiceOrb = ({
  phase,
  level,
  onPress,
  accessibilityLabel,
  size = sizes.voice.orb,
  lineMode = 'path',
}: VoiceOrbProps) => {
  const { colors, scheme } = useTheme()
  const styles = stylesFor(scheme)
  const reduceMotion = useReduceMotion()
  const wheel = natalWheelBy[scheme]
  const { smoothed, cycles } = useVoiceOrbFrame({ phase, level, reduceMotion })
  const swellStyle = useOrbSwell(smoothed, reduceMotion)
  const pressable = phase === 'idle' || phase === 'listening'
  const mode: OrbLineMode = reduceMotion ? 'static' : lineMode
  const boxSize = (size * sizes.voice.orbBox) / sizes.voice.orb
  const penWidth = tideLinePenWidth(size, wheel.strokeWidth)

  const handlePress = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    onPress()
  }

  return (
    <View style={[styles.box, { width: boxSize, height: boxSize }]}>
      <Pressable
        onPress={handlePress}
        disabled={!pressable}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ disabled: phase === 'disabled', busy: phase === 'writing' }}
        washRadius={size / 2}
        style={[styles.root, { width: size, height: size }]}
      >
        <View style={{ width: size, height: size }} pointerEvents="none">
          <OrbHalo size={size} haloScale={sizes.voice.haloScale} smoothed={smoothed} reduceMotion={reduceMotion} />
          <Animated.View style={[styles.body, { width: size, height: size }, swellStyle]}>
            <OrbDisc size={size} phase={phase} reduceMotion={reduceMotion} />
            <Svg
              width={size}
              height={size}
              viewBox={`0 0 ${TIDE_LINE_VIEWBOX} ${TIDE_LINE_VIEWBOX}`}
              style={styles.lines}
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
            >
              <G translateY={LINES_LIFT}>
                {TIDE_LINES.map((line, index) => (
                  <OrbLine
                    key={line.key}
                    index={index}
                    mode={mode}
                    smoothed={smoothed}
                    cycles={cycles}
                    stroke={colors.text.primary}
                    restInk={wheel.ink[line.ink]}
                    peakInk={wheel.ink.body}
                    strokeWidth={penWidth}
                  />
                ))}
                <OrbDots
                  phase={phase}
                  reduceMotion={reduceMotion}
                  radius={tideLineDotRadius(size, wheel.dotRadius.miniBody)}
                  fill={alpha(colors.text.primary, wheel.ink.body)}
                />
              </G>
            </Svg>
          </Animated.View>
        </View>
      </Pressable>
    </View>
  )
}
