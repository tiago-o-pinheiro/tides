import { StyleSheet } from 'react-native'
import { spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  mood: {
    ...typography.dayMoodWord,
  },
  labels: {
    marginTop: spacing[4],
  },
  divider: {
    height: 1,
    marginVertical: spacing[4],
    backgroundColor: colors.surface.divider,
  },
}))
