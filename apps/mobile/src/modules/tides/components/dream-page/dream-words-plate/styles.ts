import { StyleSheet } from 'react-native'
import { spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  line: {
    ...typography.body,
    color: colors.text.secondary,
  },
  words: {
    marginTop: spacing[4],
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing[6],
    marginTop: spacing[5],
  },
  letGo: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: spacing[6],
    rowGap: spacing[2],
  },
}))
