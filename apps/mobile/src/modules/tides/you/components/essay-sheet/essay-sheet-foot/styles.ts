import { StyleSheet } from 'react-native'
import { sizes, spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  foot: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: sizes.touchTarget.min,
  },
  choices: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    columnGap: spacing[8],
    rowGap: spacing[2],
  },
  full: {
    alignItems: 'center',
    rowGap: spacing[2],
  },
  whisper: {
    ...typography.bodySmall,
    color: colors.text.secondary,
    textAlign: 'center',
  },
}))
