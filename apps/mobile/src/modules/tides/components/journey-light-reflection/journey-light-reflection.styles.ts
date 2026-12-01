import { StyleSheet } from 'react-native'
import { spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  wrap: {
    marginTop: spacing[1],
    alignItems: 'flex-start',
  },
  line: {
    ...typography.body,
    color: colors.text.secondary,
    textAlign: 'left',
  },
}))
