import { StyleSheet } from 'react-native'
import { sizes, spacing } from '@tides/styleguide'

export const styles = StyleSheet.create({
  root: {
    alignSelf: 'center',
    alignItems: 'center',
    maxWidth: sizes.emptyState.maxWidth,
    gap: spacing[2],
  },
  figure: {
    marginBottom: spacing[3],
  },
  text: {
    textAlign: 'center',
  },
  action: {
    marginTop: spacing[4],
  },
})
