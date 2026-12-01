import { StyleSheet } from 'react-native'
import { radius, sizes, spacing } from '@tides/styleguide'
import { byScheme } from '../../theme'

export const stylesFor = byScheme((colors) =>
  StyleSheet.create({
    well: {
      backgroundColor: colors.surface.well,
      borderRadius: radius.lg,
      paddingVertical: spacing[3],
      paddingHorizontal: spacing[4],
      gap: spacing[1],
    },
    dateTarget: {
      minHeight: sizes.touchTarget.min,
      justifyContent: 'center',
      alignSelf: 'flex-start',
    },
    footRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'space-between',
      columnGap: spacing[3],
      rowGap: spacing[1],
      minHeight: sizes.touchTarget.min,
    },
    dateLine: {
      alignSelf: 'flex-start',
    },
  }),
)
