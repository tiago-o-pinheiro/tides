import { StyleSheet } from 'react-native'
import { layout, spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background.base,
  },
  scroll: {
    flex: 1,
  },
  title: {
    ...typography.title1,
    color: colors.text.primary,
    paddingHorizontal: layout.screenGutter,
  },
  hero: {
    marginTop: spacing[13],
  },
  intro: {
    ...typography.reading,
    color: colors.text.measure,
    marginTop: spacing[6],
    marginHorizontal: layout.screenGutter,
  },
  empty: {
    ...typography.title3,
    color: colors.text.secondary,
    marginTop: spacing[4],
    paddingHorizontal: layout.screenGutter,
  },
  cards: {
    marginTop: spacing[13],
  },
}))
