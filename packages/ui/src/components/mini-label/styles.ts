import { StyleSheet } from 'react-native'
import { spacing } from '@tides/styleguide'

export const styles = StyleSheet.create({
  root: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[1],
    flexShrink: 1,
  },
  text: {
    flexShrink: 1,
  },
})
