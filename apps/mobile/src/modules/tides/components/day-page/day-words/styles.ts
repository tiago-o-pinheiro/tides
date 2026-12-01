import { StyleSheet } from 'react-native'
import { spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  page: {
    ...typography.reading,
    color: colors.text.primary,
    includeFontPadding: false,
  },
  reading: {
    ...typography.voice,
    color: colors.text.primary,
    includeFontPadding: false,
  },
  plainAction: {
    alignItems: 'flex-start',
    marginTop: spacing[4],
  },
  ghost: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    opacity: 0,
  },
}))
