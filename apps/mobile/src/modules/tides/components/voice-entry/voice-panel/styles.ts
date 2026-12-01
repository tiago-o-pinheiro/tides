import { StyleSheet } from 'react-native'
import { layout, sizes, spacing } from '@tides/styleguide'

export const styles = StyleSheet.create({
  zone: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    minHeight: sizes.voice.zoneMinHeight,
    paddingHorizontal: layout.screenGutter,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[4],
  },
})
