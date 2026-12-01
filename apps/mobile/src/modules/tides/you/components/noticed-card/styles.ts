import { StyleSheet } from 'react-native'
import { spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  root: {
    gap: spacing[3],
  },
  plateBody: {
    gap: spacing[3],
  },
  empty: {
    ...typography.body,
    color: colors.text.secondary,
  },
  all: {
    alignSelf: 'flex-end',
  },
}))
