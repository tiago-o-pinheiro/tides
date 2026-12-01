import { StyleSheet } from 'react-native'
import { sizes, spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  line: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: spacing[3],
    rowGap: spacing[1],
    minHeight: sizes.touchTarget.comfortable,
    paddingHorizontal: spacing[5],
  },
  note: {
    ...typography.body,
    color: colors.text.tertiary,
  },
}))
