import { StyleSheet } from 'react-native'
import { sizes, spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) =>
  StyleSheet.create({
    root: {
      marginTop: spacing[6],
    },
    title: {
      ...typography.title4,
      color: colors.text.primary,
    },
    sub: {
      ...typography.body,
      color: colors.text.tertiaryOnSurface,
      marginTop: spacing[2],
    },
    rows: {
      marginTop: spacing[4],
    },
    row: {
      minHeight: sizes.plateRow.minHeight,
      flexDirection: 'row',
      alignItems: 'center',
      columnGap: spacing[3],
      paddingVertical: spacing[3],
    },
    divider: {
      height: 1,
      backgroundColor: colors.surface.divider,
    },
    text: {
      flex: 1,
      minWidth: 0,
      rowGap: spacing[1],
    },
    label: {
      ...typography.body,
      color: colors.text.primary,
    },
    cadence: {
      ...typography.label,
      color: colors.text.tertiaryOnSurface,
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
