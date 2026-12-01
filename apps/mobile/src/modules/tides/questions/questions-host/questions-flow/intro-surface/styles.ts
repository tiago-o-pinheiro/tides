import { StyleSheet } from 'react-native'
import { layout, spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  root: {
    flex: 1,
  },
  chrome: {
    flexDirection: 'row',
    paddingHorizontal: layout.screenGutter,
  },
  content: {
    paddingHorizontal: layout.screenGutter,
    paddingTop: spacing[13],
  },
  title: {
    ...typography.title3,
    color: colors.text.primary,
  },
  framing: {
    marginTop: spacing[8],
    gap: spacing[4],
  },
  framingParagraph: {
    ...typography.body,
    color: colors.text.secondary,
  },
  terms: {
    marginTop: spacing[8],
    gap: spacing[4],
  },
  termsLine: {
    ...typography.body,
    color: colors.text.secondary,
  },
  decision: {
    marginTop: spacing[13],
  },
}))
