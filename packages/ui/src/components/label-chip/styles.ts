import { StyleSheet } from 'react-native'
import { radius, sizes, spacing } from '@tides/styleguide'

export const styles = StyleSheet.create({
  chip: {
    minHeight: sizes.labelChip.height,
    paddingHorizontal: sizes.labelChip.paddingHorizontal,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
    alignSelf: 'flex-start',
    maxWidth: '100%',
  },
  text: {
    flexShrink: 1,
  },
})
