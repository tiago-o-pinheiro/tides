import { StyleSheet } from 'react-native'
import { FONT_FAMILIES, radius, spacing } from '@tides/styleguide'
import { byScheme } from '../theme-provider'

export const stylesFor = byScheme((colors, scheme) => StyleSheet.create({
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: colors.sage.soft,
  },
  monogram: {
    fontFamily: FONT_FAMILIES.primaryItalic,
    color: scheme === 'light' ? colors.text.primary : colors.text.secondary,
    textAlign: 'center',
    includeFontPadding: false,
  },
  dot: {
    width: spacing[4],
    height: spacing[4],
    borderRadius: radius.full,
    backgroundColor: colors.sage.emph,
  },
}))
