import { StyleSheet } from 'react-native'
import { spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  body: {
    gap: spacing[3],
  },
  hint: {
    ...typography.body,
    color: colors.text.secondary,
  },
}))
