import { StyleSheet } from 'react-native'
import { spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) =>
  StyleSheet.create({
    wrap: {
      paddingTop: spacing[8],
      paddingBottom: spacing[6],
      alignItems: 'center',
    },
    line: {
      ...typography.voiceSmall,
      color: colors.text.tertiary,
      textAlign: 'center',
    },
    retry: {
      marginTop: spacing[2],
      alignItems: 'center',
    },
  }),
)
