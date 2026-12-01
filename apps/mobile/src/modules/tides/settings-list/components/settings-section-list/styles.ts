import { StyleSheet } from 'react-native'
import { layout, sizes, spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  section: {
    flexDirection: 'column',
    gap: spacing[3],
    marginTop: spacing[8],
    marginHorizontal: layout.screenGutter,
  },
  rowStack: {
    gap: sizes.settings.rowGap,
  },
  spacer: {
    height: sizes.settings.sectionGapFirst,
  },
  hint: {
    ...typography.label,
    color: colors.text.tertiary,
    paddingTop: sizes.settings.sectionHeaderGapBottom,
    paddingHorizontal: layout.screenGutter,
  },
  version: {
    ...typography.label,
    textAlign: 'center',
    color: colors.text.tertiary,
    paddingTop: spacing[12],
    paddingBottom: spacing[13],
    paddingHorizontal: layout.screenGutter,
  },
}))
