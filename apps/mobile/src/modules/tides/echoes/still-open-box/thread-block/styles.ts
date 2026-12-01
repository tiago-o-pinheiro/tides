import { StyleSheet } from 'react-native'
import { sizes, spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  label: {
    ...typography.reading,
    color: colors.text.primary,
  },
  date: {
    ...typography.eyebrowDate,
    color: colors.text.tertiaryOnSurface,
    marginTop: spacing[1],
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: sizes.button.rowGap,
    rowGap: spacing[2],
    marginTop: spacing[3],
  },
}))
