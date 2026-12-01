import { StyleSheet } from 'react-native'
import { spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) =>
  StyleSheet.create({
    root: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      columnGap: spacing[6],
      rowGap: spacing[2],
    },
    line: {
      ...typography.bodySmall,
      color: colors.text.secondary,
    },
  }),
)
