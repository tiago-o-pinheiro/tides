import { StyleSheet } from 'react-native'
import { spacing } from '@tides/styleguide'

export const styles = StyleSheet.create({
  root: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: spacing[6],
    rowGap: spacing[3],
    paddingTop: spacing[3],
  },
})
