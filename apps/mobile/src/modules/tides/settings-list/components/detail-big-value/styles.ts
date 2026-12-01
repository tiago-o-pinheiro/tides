import { StyleSheet } from 'react-native'
import { layout, spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  container: {
    paddingHorizontal: layout.screenGutter,
  },
  eyebrow: {
    ...typography.eyebrow,
    color: colors.text.tertiary,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing[2],
    marginTop: spacing[3],
  },
  dotWrap: {
    transform: [{ translateY: -3 }],
  },
  value: {
    ...typography.settingsBigValue,
    color: colors.text.primary,
    flexShrink: 1,
    fontVariant: ['tabular-nums'],
  },
}))
