import { StyleSheet } from 'react-native'
import { layout, spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  fill: {
    flex: 1,
  },
  warmTint: {
    backgroundColor: colors.material.overlay,
    opacity: 0.85,
  },
  root: {
    flex: 1,
    paddingHorizontal: layout.screenGutter,
  },
  column: {
    flex: 1,
    width: '100%',
  },
  titleBlock: {
    alignSelf: 'stretch',
    marginBottom: spacing[7],
  },
  title: {
    ...typography.title3,
    color: colors.text.primary,
    textAlign: 'left',
  },
  reading: {
    flex: 1,
    alignSelf: 'stretch',
  },
  readingScroll: {
    flex: 1,
    alignSelf: 'stretch',
  },
  readingContent: {
    flexGrow: 1,
    alignItems: 'stretch',
    justifyContent: 'flex-start',
  },
  lead: {
    ...typography.reading,
    color: colors.text.secondary,
    textAlign: 'left',
  },
  group: {
    ...typography.eyebrow,
    fontVariant: ['tabular-nums'],
    color: colors.text.secondary,
    textAlign: 'left',
  },
  clause: {
    ...typography.readingSmall,
    color: colors.text.secondary,
    textAlign: 'left',
  },
  ghost: {
    opacity: 0,
  },
  gapLead: {
    marginTop: 0,
  },
  gapGroup: {
    marginTop: spacing[10],
  },
  gapClause: {
    marginTop: spacing[5],
  },
  gapCoda: {
    marginTop: spacing[12],
  },
  linksRow: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    columnGap: spacing[8],
    rowGap: spacing[4],
    marginTop: spacing[6],
  },
  failedNote: {
    ...typography.label,
    color: colors.text.tertiary,
    textAlign: 'left',
    marginTop: spacing[4],
  },
}))
