import { StyleSheet } from 'react-native'
import { sizes, spacing } from '@tides/styleguide'
import { byScheme } from '../../theme'

export const stylesFor = byScheme((colors) =>
  StyleSheet.create({
    root: {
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
  }),
)
