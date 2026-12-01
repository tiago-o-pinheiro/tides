import { StyleSheet } from 'react-native'
import { spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) =>
  StyleSheet.create({
    softMessage: {
      ...typography.voiceSmall,
      color: colors.text.tertiary,
      textAlign: 'left',
      paddingTop: spacing[4],
    },
    retry: {
      marginTop: spacing[2],
      alignItems: 'flex-start',
    },
    explainRows: {
      marginTop: spacing[7],
      gap: spacing[6],
    },
  }),
)
