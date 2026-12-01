import { StyleSheet } from 'react-native'
import { layout } from '@tides/styleguide'
import { byScheme } from '../theme-provider'

const labelStackHeight = layout.tabBar.barInset + layout.tabBar.barHeight + layout.tabBar.barGap

export const stylesFor = byScheme((colors) => StyleSheet.create({
  root: {
    justifyContent: 'flex-end',
  },
  row: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: layout.tabBar.rowPaddingTop,
    paddingHorizontal: layout.tabBar.rowPaddingHorizontal,
  },
  strip: {
    flexDirection: 'row',
    height: layout.tabBar.targetHeight,
    gap: layout.tabBar.gap,
  },
  slot: {
    minHeight: layout.tabBar.targetHeight,
    minWidth: layout.tabBar.slotMinWidth,
    paddingHorizontal: layout.tabBar.slotPaddingHorizontal,
    paddingBottom: labelStackHeight,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  bar: {
    position: 'absolute',
    left: 0,
    bottom: layout.tabBar.barInset,
    width: layout.tabBar.barWidth,
    height: layout.tabBar.barHeight,
    borderRadius: layout.tabBar.barHeight / 2,
    backgroundColor: colors.sage.emph,
  },
}))
