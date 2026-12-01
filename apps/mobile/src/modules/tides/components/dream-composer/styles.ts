import { StyleSheet } from 'react-native'
import { layout, spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) =>
  StyleSheet.create({
    flow: {
      flex: 1,
    },
    face: {
      flex: 1,
    },
    scroll: {
      flex: 1,
    },
    scrollContent: {
      flexGrow: 1,
      paddingHorizontal: layout.screenGutter,
      paddingTop: spacing[4],
      paddingBottom: spacing[4],
    },
    eyebrow: {
      ...typography.eyebrow,
      color: colors.text.tertiary,
    },
    title: {
      ...typography.display,
      color: colors.text.primary,
      marginTop: spacing[2],
    },
    pageWrap: {
      flexGrow: 1,
      marginTop: spacing[6],
    },
    page: {
      ...typography.reading,
      flexGrow: 1,
      padding: 0,
      color: colors.text.primary,
      textAlignVertical: 'top',
    },
    notes: {
      paddingHorizontal: layout.screenGutter,
      paddingBottom: spacing[2],
    },
    note: {
      ...typography.bodySmall,
      color: colors.text.tertiary,
    },
  }),
)
