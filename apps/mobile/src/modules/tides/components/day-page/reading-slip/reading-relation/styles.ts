import { StyleSheet } from 'react-native'
import { spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  relation: {
    marginBottom: spacing[4],
  },
  lead: {
    ...typography.voice,
    color: colors.text.primary,
    marginBottom: spacing[3],
  },
}))
