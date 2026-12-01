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
  glyphBlock: {
    alignSelf: 'flex-start',
    marginBottom: spacing[7],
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
  fact: {
    ...typography.voice,
    color: colors.text.primary,
    textAlign: 'left',
  },
  stays: {
    ...typography.voice,
    color: colors.text.primary,
    textAlign: 'left',
  },
  plus: {
    ...typography.bodySmall,
    color: colors.text.tertiary,
    textAlign: 'left',
  },
  ghost: {
    opacity: 0,
  },
  gapFact: {
    marginTop: 0,
  },
  gapStays: {
    marginTop: spacing[7],
  },
  gapPlus: {
    marginTop: spacing[8],
  },
  pillRow: {
    alignSelf: 'flex-start',
    marginTop: spacing[8],
  },
  stayRow: {
    alignSelf: 'flex-start',
    marginTop: spacing[6],
  },
}))
