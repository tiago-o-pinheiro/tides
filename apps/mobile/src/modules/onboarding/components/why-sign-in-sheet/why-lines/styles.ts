import { StyleSheet } from 'react-native'
import { sizes, spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) =>
  StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: spacing[3],
    },
    box: {
      width: sizes.explainRow.box,
      height: sizes.explainRow.box,
      borderRadius: sizes.explainRow.radius,
      backgroundColor: colors.surface.chip,
      alignItems: 'center',
      justifyContent: 'center',
    },
    copy: {
      flex: 1,
      gap: spacing[1],
    },
    title: {
      ...typography.title4,
      color: colors.text.primary,
    },
    sub: {
      ...typography.bodySmall,
      color: colors.text.secondary,
    },
    note: {
      ...typography.bodySmall,
      color: colors.text.tertiary,
    },
    ghost: {
      opacity: 0,
    },
    lineIndent: {
      marginLeft: sizes.explainRow.box + spacing[3],
    },
  }),
)
