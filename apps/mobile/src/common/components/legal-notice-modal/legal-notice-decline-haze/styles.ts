import { StyleSheet } from 'react-native'
import { typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  line: {
    position: 'absolute',
    left: 0,
    right: 0,
  },
  text: {
    ...typography.body,
    color: colors.text.primary,
    textAlign: 'left',
  },
}))
