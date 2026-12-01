import { Pressable, Text } from 'react-native'
import Animated from 'react-native-reanimated'
import { sizes, typography } from '@tides/styleguide'
import { useTheme } from '../../hooks/use-theme'
import { ChromeGlyph } from '../chrome-glyph'
import { useLabelChipMotion, type LabelChipState } from './hooks/use-label-chip-motion'
import { styles } from './styles'

export type { LabelChipState }

export type LabelKind = 'theme' | 'person' | 'place'

type LabelChipProps = {
  label: string
  state?: LabelChipState
  onPress?: () => void
  accessibilityHint?: string
  kind?: LabelKind
  kindLabel?: string
}

const HIT_SLOP = {
  top: sizes.labelChip.hitSlopVertical,
  bottom: sizes.labelChip.hitSlopVertical,
  left: sizes.labelChip.hitSlopHorizontal,
  right: sizes.labelChip.hitSlopHorizontal,
} as const

export const LabelChip = ({ label, state = 'rest', onPress, accessibilityHint, kind, kindLabel }: LabelChipProps) => {
  const { colors } = useTheme()
  const { animatedStyle, handlePressIn, handlePressOut } = useLabelChipMotion(state)

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={kindLabel ? `${label}, ${kindLabel}` : label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ expanded: state === 'open' }}
      hitSlop={HIT_SLOP}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      <Animated.View style={[styles.chip, animatedStyle]}>
        {kind ? <ChromeGlyph name={kind} size={sizes.labelChip.glyph} color={colors.text.secondary} /> : null}
        <Text
          numberOfLines={1}
          ellipsizeMode="tail"
          maxFontSizeMultiplier={sizes.fontScaleCeiling.body}
          style={[styles.text, typography.action, { color: colors.text.primary }]}
        >
          {label}
        </Text>
      </Animated.View>
    </Pressable>
  )
}
