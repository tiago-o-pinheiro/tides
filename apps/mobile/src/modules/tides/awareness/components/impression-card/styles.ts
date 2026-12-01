import { StyleSheet } from 'react-native'
import { spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  wash: {
    marginHorizontal: -spacing[6],
    paddingHorizontal: spacing[6],
    marginVertical: -spacing[8],
    paddingVertical: spacing[8],
  },
  eyebrow: {
    ...typography.eyebrow,
    color: colors.text.secondary,
  },
  sentence: {
    marginTop: spacing[3],
  },
  stateLine: {
    ...typography.label,
    color: colors.text.tertiary,
    marginTop: spacing[2],
  },
}))
