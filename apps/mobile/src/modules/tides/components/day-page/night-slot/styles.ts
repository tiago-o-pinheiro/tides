import { StyleSheet } from 'react-native'
import { radius, spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  slot: {
    marginTop: spacing[3],
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[4],
    borderRadius: radius.xl,
    backgroundColor: colors.reflection.surface,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: spacing[3],
  },
  eyebrow: {
    ...typography.eyebrow,
    color: colors.text.tertiary,
    flexShrink: 1,
  },
  word: {
    ...typography.journeyMoodWord,
    color: colors.text.secondary,
    flexShrink: 1,
  },
  text: {
    ...typography.readingSmall,
    color: colors.text.secondary,
    marginTop: spacing[2],
  },
}))
