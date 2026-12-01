import { StyleSheet } from 'react-native'
import { layout, spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) =>
  StyleSheet.create({
    root: {
      flex: 1,
    },
    listContent: {
      flexGrow: 1,
    },
    headerBlock: {
      paddingHorizontal: layout.screenGutter,
      paddingBottom: 0,
      gap: spacing[4],
    },
    softMessage: {
      ...typography.voiceSmall,
      color: colors.text.tertiary,
      textAlign: 'center',
      paddingTop: spacing[8],
    },
  }),
)
