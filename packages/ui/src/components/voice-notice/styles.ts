import { StyleSheet } from 'react-native'
import { spacing, typography } from '@tides/styleguide'
import { byScheme } from '../../theme'

export const stylesFor = byScheme((colors) =>
  StyleSheet.create({
    container: {
      alignItems: 'center',
      gap: spacing[2],
    },
    title: {
      ...typography.body,
      color: colors.text.primary,
      textAlign: 'center',
    },
    body: {
      ...typography.label,
      color: colors.text.secondary,
      textAlign: 'center',
    },
    actions: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'center',
      columnGap: 10,
      rowGap: spacing[2],
      marginTop: spacing[2],
    },
    actionsStacked: {
      flexDirection: 'column',
    },
  }),
)
