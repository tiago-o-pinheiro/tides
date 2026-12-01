import { StyleSheet } from 'react-native'
import { spacing, typography } from '@tides/styleguide'
import { byScheme } from '../../theme'

export const stylesFor = byScheme((colors) =>
  StyleSheet.create({
    container: {
      alignItems: 'center',
    },
    status: {
      ...typography.bodySmall,
      color: colors.text.primary,
      textAlign: 'center',
    },
    sub: {
      ...typography.label,
      color: colors.text.tertiary,
      textAlign: 'center',
      marginTop: spacing[1],
    },
  }),
)
