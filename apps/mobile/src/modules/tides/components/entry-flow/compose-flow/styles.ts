import { StyleSheet } from 'react-native'
import { layout, spacing } from '@tides/styleguide'

export const styles = StyleSheet.create({
  flow: {
    flex: 1,
  },
  capsule: {
    paddingHorizontal: layout.screenGutter,
    marginTop: spacing[4],
  },
  face: {
    flex: 1,
  },
})
