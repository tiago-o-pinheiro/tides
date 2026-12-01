import { StyleSheet } from 'react-native'
import { radius } from '@tides/styleguide'
import { byScheme } from '../../theme'

export const stylesFor = byScheme((colors) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      padding: 4,
      borderRadius: radius.lg,
      backgroundColor: colors.surface.well,
    },
  }),
)
