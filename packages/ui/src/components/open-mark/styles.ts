import { StyleSheet } from 'react-native'
import { sizes } from '@tides/styleguide'
import { byScheme } from '../../theme'

export const stylesFor = byScheme((colors) =>
  StyleSheet.create({
    circle: {
      width: sizes.openMark.diameter,
      height: sizes.openMark.diameter,
      borderRadius: sizes.openMark.diameter / 2,
      backgroundColor: colors.surface.chip,
      alignItems: 'center',
      justifyContent: 'center',
    },
  }),
)
