import { Pressable, Text, View } from 'react-native'
import Animated from 'react-native-reanimated'
import Svg, { Circle, Line, Path } from 'react-native-svg'
import { opacity, sizes, typography } from '@tides/styleguide'
import { alpha } from '@tides/utils'
import { useTheme } from '@tides/ui/theme'
import { useCappedLineHeight } from '../../hooks/use-capped-line-height'
import { useStopChoice } from './hooks/use-stop-choice'
import { useStopTargets } from './hooks/use-stop-targets'
import { useWaveMorph, WAVE_BASE_Y, WAVE_H, WAVE_W, xAt } from './hooks/use-wave-morph'
import { stylesFor } from './styles'

const AnimatedPath = Animated.createAnimatedComponent(Path)
const AnimatedCircle = Animated.createAnimatedComponent(Circle)

const WORD_CEILING = sizes.fontScaleCeiling.instrument

type IntensityFillProps = {
  value: number
  onChange: (value: number) => void
  labels: readonly string[]
  accessibilityLabel?: string
}

export const IntensityFill = ({ value, onChange, labels, accessibilityLabel }: IntensityFillProps) => {
  const { colors, isLight: isLightTheme, scheme } = useTheme()
  const styles = stylesFor(scheme)
  const stops = labels.length
  const { pathProps, crestProps } = useWaveMorph({ value, stops })
  const { stopTargets, wordBoxes, onWaveLayout } = useStopTargets(stops)
  const chooseStop = useStopChoice(value, onChange)
  const restingLineHeight = useCappedLineHeight(typography.intensityLabel.lineHeight, WORD_CEILING)
  const chosenLineHeight = useCappedLineHeight(typography.journeyMoodWord.lineHeight, WORD_CEILING)

  return (
    <View style={styles.outer}>
      <View style={styles.group} accessibilityRole="radiogroup" accessibilityLabel={accessibilityLabel}>
        <View style={styles.wave} onLayout={onWaveLayout}>
          <Svg
            viewBox={`0 0 ${WAVE_W} ${WAVE_H}`}
            width="100%"
            height={WAVE_H}
          >
            <Line
              x1={12}
              y1={WAVE_BASE_Y}
              x2={WAVE_W - 12}
              y2={WAVE_BASE_Y}
              stroke={isLightTheme ? colors.orb.shadow : alpha(colors.text.primary, opacity.intensityBaseline)}
              strokeWidth={1}
            />

            <AnimatedPath
              animatedProps={pathProps}
              fill="none"
              stroke={isLightTheme ? colors.sage.ink : colors.sage.emph}
              strokeWidth={1.5}
              strokeLinecap="round"
            />

            {labels.map((_, i) => {
              const x = xAt(i, stops)
              const active = i === value
              return (
                <Line
                  key={`stop-${i}`}
                  x1={x}
                  y1={WAVE_BASE_Y - 4}
                  x2={x}
                  y2={WAVE_BASE_Y + 4}
                  stroke={
                    active
                      ? colors.text.primary
                      : isLightTheme
                        ? colors.text.secondary
                        : alpha(colors.text.primary, opacity.intensityTick)
                  }
                  strokeWidth={active ? 1.5 : 1}
                />
              )
            })}

            <AnimatedCircle
              animatedProps={crestProps}
              r={4}
              fill={colors.text.primary}
            />
          </Svg>
        </View>

        <View
          style={styles.words}
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          {wordBoxes.map((box, i) => {
            const chosen = i === value
            return (
              <View key={`word-${i}`} style={[styles.wordBox, { left: box.left, width: box.width }]}>
                <Text
                  numberOfLines={1}
                  maxFontSizeMultiplier={WORD_CEILING}
                  style={
                    chosen
                      ? [styles.wordChosen, { lineHeight: chosenLineHeight }]
                      : [styles.wordResting, { lineHeight: restingLineHeight }]
                  }
                >
                  {labels[i]}
                </Text>
              </View>
            )
          })}
        </View>

        {stopTargets.map((target, i) => (
          <Pressable
            key={`stop-radio-${i}`}
            accessibilityRole="radio"
            accessibilityLabel={labels[i]}
            accessibilityState={{ checked: i === value }}
            onPress={() => chooseStop(i)}
            style={[styles.radio, { left: target.left, width: target.width }]}
          />
        ))}
      </View>
    </View>
  )
}
