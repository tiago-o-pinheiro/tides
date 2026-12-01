import { StyleSheet } from 'react-native'
import { radius, sizes, spacing } from '@tides/styleguide'
import { buttonShell } from './button-shell'

const focusRingOutset = sizes.button.focusRingGap + sizes.button.focusRingWidth

export const styles = StyleSheet.create({
  button: {
    ...buttonShell,
  },
  compact: {
    minHeight: sizes.button.compactHeight,
    height: sizes.button.compactHeight,
    paddingVertical: 0,
    paddingHorizontal: spacing[4],
    borderRadius: radius.xl,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: sizes.button.rowGap,
  },
  dot: {
    width: sizes.button.dot,
    height: sizes.button.dot,
    borderRadius: radius.full,
    marginRight: spacing[2] - sizes.button.rowGap,
  },
  glyph: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  pairedLabel: {
    flexShrink: 1,
    textAlign: 'center',
  },
  focusRing: {
    position: 'absolute',
    top: -focusRingOutset,
    left: -focusRingOutset,
    right: -focusRingOutset,
    bottom: -focusRingOutset,
    borderWidth: sizes.button.focusRingWidth,
    borderRadius: radius.xl + focusRingOutset,
  },
})
