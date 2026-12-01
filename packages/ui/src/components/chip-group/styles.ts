import { StyleSheet } from 'react-native'
import { spacing } from '@tides/styleguide'

export const styles = StyleSheet.create({
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: spacing[3],
    rowGap: spacing[3],
    marginTop: spacing[2],
  },
})
