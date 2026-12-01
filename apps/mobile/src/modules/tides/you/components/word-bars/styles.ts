import { StyleSheet } from 'react-native'
import { sizes, spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  plate: {
    gap: spacing[4],
  },
  lead: {
    ...typography.readingSmall,
    color: colors.text.primary,
  },
  leadWord: {
    fontFamily: typography.journeyMoodWord.fontFamily,
  },
  rows: {
    gap: spacing[3],
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
    minHeight: sizes.you.wordRowMin,
  },
  rowStacked: {
    flexDirection: 'column',
    alignItems: 'stretch',
    gap: spacing[1],
    minHeight: sizes.you.wordRowMin,
  },
  rowHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[2],
  },
  word: {
    ...typography.journeyMoodWord,
    width: sizes.you.wordColumn,
  },
  wordStacked: {
    ...typography.journeyMoodWord,
    flexShrink: 1,
  },
  barArea: {
    flex: 1,
    justifyContent: 'center',
  },
  barAreaStacked: {
    justifyContent: 'center',
  },
  bar: {
    height: sizes.you.barHeight,
    borderRadius: sizes.you.barHeight / 2,
  },
  count: {
    ...typography.label,
    width: sizes.you.countColumn,
    textAlign: 'right',
    color: colors.text.secondary,
    fontVariant: ['tabular-nums'],
  },
  countStacked: {
    ...typography.label,
    textAlign: 'right',
    color: colors.text.secondary,
    fontVariant: ['tabular-nums'],
  },
  foot: {
    ...typography.body,
    color: colors.text.tertiaryOnSurface,
  },
  note: {
    ...typography.body,
    color: colors.text.secondary,
  },
}))
