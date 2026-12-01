import { StyleSheet } from 'react-native'
import { spacing } from '@tides/styleguide'

export const styles = StyleSheet.create({
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    columnGap: spacing[3],
  },
  glyph: {
    flexShrink: 0,
  },
  title: {
    flexShrink: 1,
    minWidth: 0,
  },
  sub: {
    marginTop: spacing[1],
  },
})
