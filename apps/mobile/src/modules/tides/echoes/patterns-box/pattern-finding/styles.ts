import { StyleSheet } from 'react-native'
import { spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  finding: {
    gap: spacing[3],
  },
  body: {
    ...typography.reading,
    color: colors.text.primary,
  },
}))
