import { StyleSheet } from 'react-native'
import { radius, sizes } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  dotSlot: {
    width: sizes.you.essay.keptDot,
    height: sizes.you.essay.keptDot,
  },
  dot: {
    width: sizes.you.essay.keptDot,
    height: sizes.you.essay.keptDot,
    borderRadius: radius.full,
    backgroundColor: colors.sage.ink,
  },
}))
