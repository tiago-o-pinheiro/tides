import { StyleSheet } from 'react-native'
import { spacing } from '@tides/styleguide'
import { byScheme } from '../../theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  rule: {
    height: 1,
    marginVertical: spacing[3],
    backgroundColor: colors.surface.divider,
  },
}))
