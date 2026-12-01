import { StyleSheet } from 'react-native'
import { spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  body: {
    gap: spacing[3],
  },
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    columnGap: spacing[3],
  },
  eyebrow: {
    ...typography.eyebrow,
    flexShrink: 1,
    color: colors.text.tertiaryOnSurface,
  },
  title: {
    ...typography.title3,
    color: colors.text.primary,
  },
  action: {
    alignSelf: 'flex-start',
    marginTop: spacing[1],
  },
}))
