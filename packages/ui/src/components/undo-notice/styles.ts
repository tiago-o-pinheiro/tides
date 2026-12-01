import { StyleSheet } from 'react-native'
import { radius, sizes, spacing, typography } from '@tides/styleguide'
import { byScheme } from '../../theme'

export const stylesFor = byScheme((colors) =>
  StyleSheet.create({
    root: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'space-between',
      columnGap: spacing[3],
      minHeight: sizes.touchTarget.min,
      paddingLeft: spacing[4],
      paddingRight: spacing[1],
      borderRadius: radius.lg,
      backgroundColor: colors.surface.well,
    },
    message: {
      ...typography.bodySmall,
      color: colors.text.secondary,
      flexShrink: 1,
    },
  }),
)
