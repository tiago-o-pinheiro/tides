import { StyleSheet } from 'react-native'
import { spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  titleBlock: {
    paddingHorizontal: spacing[6],
    paddingTop: spacing[7],
    paddingBottom: 0,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  title: {
    ...typography.title1,
    color: colors.text.primary,
  },
}))
