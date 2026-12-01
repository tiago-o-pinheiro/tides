import { StyleSheet } from 'react-native'
import { layout, spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  root: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: layout.screenGutter,
  },
  eyebrow: {
    ...typography.eyebrowDate,
    color: colors.text.tertiary,
  },
  title: {
    ...typography.title2,
    color: colors.text.primary,
    marginTop: spacing[3],
  },
  word: {
    ...typography.journeyMoodWord,
    color: colors.text.secondary,
    marginTop: spacing[3],
  },
  text: {
    ...typography.reading,
    color: colors.text.primary,
    marginTop: spacing[6],
  },
  edit: {
    alignItems: 'flex-start',
    marginTop: spacing[6],
  },
  keptWords: {
    marginTop: spacing[6],
  },
  between: {
    marginTop: spacing[8],
  },
  header: {
    marginBottom: spacing[3],
  },
}))
