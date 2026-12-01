import { StyleSheet } from 'react-native'
import { spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  root: {
    gap: spacing[3],
  },
  body: {
    gap: spacing[3],
  },
  sub: {
    ...typography.body,
    color: colors.text.secondary,
  },
  actions: {
    gap: spacing[3],
    alignItems: 'flex-start',
  },
}))
