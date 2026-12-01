import { StyleSheet } from 'react-native'
import { layout, spacing } from '@tides/styleguide'

export const styles = StyleSheet.create({
  root: {
    flex: 1,
    overflow: 'hidden',
  },
  content: {
    paddingHorizontal: layout.screenGutter,
  },
  date: {
    marginTop: spacing[4],
  },
  title: {
    marginTop: spacing[3],
  },
  group: {
    marginTop: spacing[6],
    gap: spacing[3],
  },
  pageText: {
    marginTop: spacing[4],
  },
})
