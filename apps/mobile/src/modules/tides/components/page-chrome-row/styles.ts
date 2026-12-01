import { StyleSheet } from 'react-native'
import { layout, sizes } from '@tides/styleguide'

export const styles = StyleSheet.create({
  floating: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: layout.screenGutter,
    height: sizes.composer.topBar,
  },
})
