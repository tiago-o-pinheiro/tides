import { StyleSheet } from 'react-native'
import { spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  paragraph: {
    ...typography.voice,
    color: colors.text.primary,
  },
  paragraphGap: {
    marginTop: spacing[4],
  },
  waitBars: {
    marginTop: spacing[3],
  },
  question: {
    marginTop: spacing[6],
  },
  questionEyebrow: {
    ...typography.eyebrow,
    color: colors.text.tertiaryOnSurface,
  },
  questionText: {
    marginTop: spacing[2],
  },
  action: {
    marginTop: spacing[4],
    alignItems: 'flex-start',
  },
  supportBody: {
    ...typography.voiceSmall,
    color: colors.text.secondary,
    marginTop: spacing[4],
  },
}))
