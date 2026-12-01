import { StyleSheet } from 'react-native'
import { sizes, spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  eyebrow: {
    ...typography.eyebrow,
    color: colors.text.tertiary,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  dateLine: {
    ...typography.label,
    color: colors.text.tertiary,
    textAlign: 'center',
    marginTop: spacing[1],
  },
  footNote: {
    ...typography.label,
    color: colors.text.tertiary,
    textAlign: 'center',
    maxWidth: sizes.text.narrowMeasure,
  },
  footDisclaimer: {
    ...typography.label,
    color: colors.text.tertiary,
    textAlign: 'center',
    maxWidth: sizes.text.narrowMeasure,
    marginTop: spacing[1],
  },
  sharePhase: {
    ...typography.label,
    color: colors.text.secondary,
    textAlign: 'center',
    minHeight: typography.label.lineHeight,
  },
  shareRow: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: sizes.touchTarget.min,
  },
}))
