import { StyleSheet } from 'react-native'
import { spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) =>
  StyleSheet.create({
    root: {
      paddingTop: spacing[6],
      gap: spacing[3],
      alignItems: 'flex-start',
    },
    line: {
      ...typography.body,
      color: colors.text.secondary,
    },
  }),
)
