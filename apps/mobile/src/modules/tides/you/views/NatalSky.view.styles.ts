import { StyleSheet } from 'react-native'
import { layout, sizes, spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background.base,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: layout.screenGutter,
  },
  eyebrow: {
    ...typography.eyebrow,
    color: colors.text.tertiary,
  },
  title: {
    ...typography.title1,
    color: colors.text.primary,
  },
  whisper: {
    ...typography.label,
    fontVariant: ['tabular-nums'],
    color: colors.text.tertiary,
    marginTop: spacing[2],
  },
  movement: {
    marginTop: spacing[13],
  },
  sections: {
    gap: spacing[6],
  },
  block: {
    gap: spacing[3],
  },
  chart: {
    alignItems: 'center',
    gap: spacing[4],
  },
  caption: {
    ...typography.voiceSmall,
    color: colors.text.secondary,
  },
  unreadable: {
    ...typography.reading,
    color: colors.text.secondary,
  },
  closing: {
    ...typography.body,
    color: colors.text.tertiary,
    textAlign: 'center',
    alignSelf: 'center',
    maxWidth: sizes.text.settledLineMeasure,
    marginTop: spacing[13],
  },
}))
