import { Text, View } from 'react-native'
import { useStepperRepeat } from './hooks/use-stepper-repeat'
import { StepperArrow } from './stepper-arrow'
import { stylesFor } from './styles'
import { useTheme } from '../../theme'

type StepperProps = {
  value: number
  min: number
  max: number
  onChange: (next: number) => void
  accessibilityLabel: string
  label?: string
  formatValue?: (value: number) => string
  dimmed?: boolean
  unset?: boolean
}

export const Stepper = ({
  value,
  min,
  max,
  onChange,
  accessibilityLabel,
  label,
  formatValue = (v) => String(v).padStart(2, '0'),
  dimmed = false,
  unset = false,
}: StepperProps) => {
  const { scheme, isLight } = useTheme()
  const styles = stylesFor(scheme)
  const { startHold, stopHold } = useStepperRepeat({ min, max, onStep: onChange })
  const formatted = formatValue(value)

  return (
    <View style={[styles.column, dimmed ? styles.dimmed : null]}>
      {label ? (
        <Text style={styles.label} maxFontSizeMultiplier={1.3} numberOfLines={1}>
          {label}
        </Text>
      ) : null}
      <View style={styles.row}>
        <StepperArrow
          glyph="−"
          onHoldStart={() => startHold(value, -1)}
          onHoldEnd={stopHold}
        />
        <Text
          style={[styles.numeral, unset && isLight ? styles.numeralUnset : null]}
          maxFontSizeMultiplier={1.3}
          numberOfLines={1}
          accessibilityRole="adjustable"
          accessibilityLabel={accessibilityLabel}
          accessibilityValue={{ min, max, now: value, text: formatted }}
          onAccessibilityAction={(event) => {
            if (event.nativeEvent.actionName === 'increment') {
              onChange(value >= max ? min : value + 1)
            } else if (event.nativeEvent.actionName === 'decrement') {
              onChange(value <= min ? max : value - 1)
            }
          }}
        >
          {formatted}
        </Text>
        <StepperArrow
          glyph="+"
          onHoldStart={() => startHold(value, 1)}
          onHoldEnd={stopHold}
        />
      </View>
    </View>
  )
}
