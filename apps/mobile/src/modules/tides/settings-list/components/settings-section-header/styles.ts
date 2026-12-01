import { StyleSheet } from 'react-native'
import { layout, sizes, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  header: {
    ...typography.eyebrow,
    color: colors.text.tertiary,
    paddingHorizontal: layout.screenGutter,
    paddingBottom: sizes.settings.sectionHeaderGapBottom,
  },
}))
