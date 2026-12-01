import { StyleSheet } from 'react-native'
import { radius, spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  body: {
    gap: spacing[3],
  },
  signatureRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    columnGap: spacing[3],
  },
  chip: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1],
    borderRadius: radius.full,
    backgroundColor: colors.surface.chip,
  },
  chipLabel: {
    ...typography.label,
    color: colors.text.primary,
  },
}))
