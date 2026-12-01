import { StyleSheet } from 'react-native'
import { radius } from '@tides/styleguide'
import { byScheme } from '../../theme'

export const stylesFor = byScheme((colors) =>
  StyleSheet.create({
    slot: {
      justifyContent: 'center',
      alignItems: 'flex-start',
    },
    bar: {
      backgroundColor: colors.ink.rule,
      borderRadius: radius.full,
    },
    block: {
      width: '100%',
      backgroundColor: colors.surface.card,
    },
  }),
)
