import { StyleSheet } from 'react-native'
import { spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  failedNote: {
    ...typography.label,
    color: colors.text.tertiary,
    textAlign: 'center',
    marginTop: spacing[3],
  },
}))
