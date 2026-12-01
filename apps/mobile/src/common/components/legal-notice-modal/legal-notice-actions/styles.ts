import { StyleSheet } from 'react-native'
import { spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  pairRow: {
    flexDirection: 'row',
    gap: spacing[4],
    alignSelf: 'stretch',
    marginTop: spacing[8],
  },
  pairChoice: {
    flex: 1,
  },
  failedNote: {
    ...typography.label,
    color: colors.text.tertiary,
    textAlign: 'left',
    marginTop: spacing[4],
  },
}))
