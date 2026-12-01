import { StyleSheet } from 'react-native'
import { spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  line: {
    flexDirection: 'column',
    alignItems: 'center',
    rowGap: spacing[1],
  },
  note: {
    ...typography.bodySmall,
    color: colors.text.tertiary,
    textAlign: 'center',
  },
}))
