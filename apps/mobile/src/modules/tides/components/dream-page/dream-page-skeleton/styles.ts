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
  title: {
    marginTop: spacing[3],
  },
  word: {
    marginTop: spacing[3],
  },
  text: {
    marginTop: spacing[6],
  },
})
