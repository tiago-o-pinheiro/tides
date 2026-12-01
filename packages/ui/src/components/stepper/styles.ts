import { StyleSheet } from 'react-native'
import { FONT_FAMILIES, opacity, sizes, spacing, typography } from '@tides/styleguide'
import { alpha } from '@tides/utils'
import { byScheme } from '../../theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  column: {
    alignItems: 'center',
    gap: spacing[1],
  },
  dimmed: {
    opacity: opacity.unset,
  },
  label: {
    ...typography.eyebrow,
    color: colors.text.tertiary,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  numeral: {
    ...typography.settingsNumeral,
    minWidth: sizes.stepper.numeralMinWidth,
    color: colors.text.primary,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  numeralUnset: {
    color: alpha(colors.text.primary, opacity.unsetNumeralLight),
    fontFamily: FONT_FAMILIES.secondary,
  },
}))
