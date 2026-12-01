import { StyleSheet } from 'react-native'
import { spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) =>
  StyleSheet.create({
    phrase: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      columnGap: spacing[3],
    },
    glyph: {
      marginTop: spacing[1],
    },
    thread: {
      flex: 1,
      ...typography.reading,
      color: colors.text.primary,
    },
    line: {
      ...typography.body,
      color: colors.text.tertiaryOnSurface,
      marginTop: spacing[2],
    },
    actions: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      columnGap: spacing[6],
      rowGap: spacing[3],
      marginTop: spacing[4],
    },
  }),
)
