import { StyleSheet } from 'react-native'
import { radius, spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  pairs: {
    gap: spacing[6],
  },
  yours: {
    ...typography.reading,
    color: colors.text.primary,
  },
  well: {
    marginTop: spacing[4],
    padding: spacing[4],
    borderRadius: radius.lg,
    backgroundColor: colors.surface.well,
  },
  tides: {
    ...typography.reading,
    fontFamily: typography.voice.fontFamily,
    color: colors.text.primary,
  },
  waiting: {
    color: colors.text.secondary,
  },
  action: {
    marginTop: spacing[4],
    alignItems: 'flex-start',
  },
}))
