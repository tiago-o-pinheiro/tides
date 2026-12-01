import { StyleSheet } from 'react-native'
import { elevationBy, radius, sizes } from '@tides/styleguide'
import { byScheme } from '../../theme'

export const stylesFor = byScheme((colors, scheme) =>
  StyleSheet.create({
    hit: {
      width: '100%',
      height: '100%',
      alignItems: 'center',
      justifyContent: 'center',
    },
    circle: {
      width: sizes.touchTarget.min,
      height: sizes.touchTarget.min,
      borderRadius: radius.full,
      backgroundColor: colors.surface.button,
      borderTopWidth: 1,
      borderTopColor: colors.surface.buttonEdge,
    },
    lifted: {
      ...elevationBy[scheme].card,
    },
  }),
)
