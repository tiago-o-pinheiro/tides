import { useContext, useMemo, type ReactNode } from 'react'
import { Text, View } from 'react-native'
import { sizes, typography } from '@tides/styleguide'
import { getAnimatedPressable } from './animated-pressable'
import { BreathingDot } from './breathing-dot'
import { ButtonPairContext } from './button-pair.context'
import { type ButtonSize, type ButtonVariant } from './button.types'
import { FocusRing } from './focus-ring'
import { useKeyboardFocus } from './hooks/use-keyboard-focus'
import { useLabelInk } from './hooks/use-label-ink'
import { usePressAnimation } from './hooks/use-press-animation'
import { usePrimaryProgress } from './hooks/use-primary-progress'
import { styles } from './styles'

const MINIMUM_LABEL_FONT_SCALE = sizes.button.minLabelFontSize / typography.action.fontSize

export type ButtonProps = {
  label: string
  onPress: () => void
  variant?: ButtonVariant
  size?: ButtonSize
  leadingGlyph?: ReactNode
  trailingGlyph?: ReactNode
  disabled?: boolean
  loading?: boolean
  selected?: boolean
  accessibilityLabel?: string
  accessibilityHint?: string
  testID?: string
}

export const Button = ({
  label,
  onPress,
  variant = 'primary',
  size = 'standard',
  leadingGlyph,
  trailingGlyph,
  disabled = false,
  loading = false,
  selected,
  accessibilityLabel,
  accessibilityHint,
  testID,
}: ButtonProps) => {
  const AnimatedPressable = getAnimatedPressable()
  const pair = useContext(ButtonPairContext)
  const pairStyle = useMemo(
    () => (pair ? { minHeight: pair.minHeight, paddingVertical: pair.paddingVertical } : null),
    [pair],
  )
  const compact = size === 'compact'
  const inert = disabled || loading
  const litAsPrimary = variant === 'primary' || selected === true || loading
  const primaryProgress = usePrimaryProgress(litAsPrimary ? 'primary' : 'secondary')
  const { animatedStyle, handlePress, handlePressIn, handlePressOut } = usePressAnimation({
    disabled,
    loading,
    primaryProgress,
    onPress,
  })
  const { ink } = useLabelInk(disabled)
  const { focused, handleFocus, handleBlur } = useKeyboardFocus()

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: inert, busy: loading, ...(selected === undefined ? {} : { selected }) }}
      testID={testID}
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onFocus={handleFocus}
      onBlur={handleBlur}
      disabled={inert}
      style={[styles.button, compact ? styles.compact : null, pairStyle, animatedStyle]}
    >
      {focused ? <FocusRing /> : null}
      <View style={styles.row}>
        {loading ? <BreathingDot color={ink} /> : null}
        {leadingGlyph ? <View style={styles.glyph}>{leadingGlyph}</View> : null}
        <Text
          maxFontSizeMultiplier={sizes.button.labelFontScaleCeiling}
          adjustsFontSizeToFit
          minimumFontScale={MINIMUM_LABEL_FONT_SCALE}
          numberOfLines={compact ? 1 : pair?.lineAllowance}
          style={[typography.action, { color: ink }, pair ? styles.pairedLabel : null]}
        >
          {label}
        </Text>
        {trailingGlyph ? <View style={styles.glyph}>{trailingGlyph}</View> : null}
      </View>
    </AnimatedPressable>
  )
}
