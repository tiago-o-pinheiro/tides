import { StyleSheet } from 'react-native'
import { spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing[2],
    marginBottom: spacing[4],
  },
  mark: {
    flexShrink: 0,
  },
  label: {
    flexShrink: 1,
    minWidth: 0,
    ...typography.eyebrow,
    color: colors.text.tertiaryOnSurface,
  },
}))
