import { StyleSheet } from 'react-native'
import { spacing } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  hairline: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.material.hairlineCream,
    marginHorizontal: spacing[6],
  },
  edgeGap: {
    height: spacing[6],
  },
}))
