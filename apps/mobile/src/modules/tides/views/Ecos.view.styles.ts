import { StyleSheet } from 'react-native'
import { layout, spacing } from '@tides/styleguide'

export const ecosStyles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    paddingHorizontal: layout.screenGutter,
  },
  header: {
    marginBottom: spacing[8],
  },
  sections: {
    gap: layout.group.part,
  },
})
