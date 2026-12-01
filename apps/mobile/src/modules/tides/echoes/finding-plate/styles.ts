import { StyleSheet } from 'react-native'
import { spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  rubric: {
    marginTop: spacing[8],
  },
  card: {
    marginTop: spacing[3],
  },
  otherCard: {
    marginTop: spacing[4],
  },
  eyebrow: {
    ...typography.eyebrow,
    color: colors.text.secondary,
  },
  body: {
    ...typography.reading,
    color: colors.text.measure,
    marginTop: spacing[3],
  },
  otherBody: {
    ...typography.reading,
    color: colors.text.measure,
  },
}))
