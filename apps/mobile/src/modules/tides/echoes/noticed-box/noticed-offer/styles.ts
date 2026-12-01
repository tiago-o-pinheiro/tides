import { StyleSheet } from 'react-native'
import { sizes, spacing } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme(() => StyleSheet.create({
  body: {
    gap: spacing[3],
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: sizes.button.rowGap,
    rowGap: spacing[2],
  },
}))
