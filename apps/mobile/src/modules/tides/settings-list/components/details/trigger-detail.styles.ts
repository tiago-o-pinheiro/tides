import { StyleSheet } from 'react-native'
import { sizes, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  hourRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    minHeight: sizes.touchTarget.min,
  },
  hourLabel: {
    ...typography.body,
    color: colors.text.primary,
  },
  hourValue: {
    ...typography.bodySmall,
    color: colors.text.primary,
    fontVariant: ['tabular-nums'],
  },
}))
