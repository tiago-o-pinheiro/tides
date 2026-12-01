import { StyleSheet } from 'react-native'
import { sizes, spacing } from '@tides/styleguide'

export const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    columnGap: spacing[8],
    rowGap: spacing[2],
  },
  rowStart: {
    justifyContent: 'flex-start',
    columnGap: spacing[6],
  },
  rowButtons: {
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
    columnGap: sizes.button.rowGap,
  },
})
