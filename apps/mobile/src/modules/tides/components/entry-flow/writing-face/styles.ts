import { StyleSheet } from 'react-native'
import { layout, spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  face: {
    flex: 1,
  },
  contextLine: {
    paddingHorizontal: layout.screenGutter,
    marginTop: spacing[3],
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: layout.screenGutter,
    paddingTop: spacing[6],
    paddingBottom: spacing[4],
  },
  title: {
    ...typography.display,
    color: colors.text.primary,
  },
  titleTyping: {
    color: colors.text.secondary,
  },
  pageWrap: {
    flexGrow: 1,
    marginTop: spacing[6],
  },
  page: {
    ...typography.reading,
    flexGrow: 1,
    padding: 0,
    color: colors.text.primary,
    textAlignVertical: 'top',
  },
  savedWordsGhost: {
    ...typography.reading,
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    opacity: 0,
  },
  notes: {
    paddingHorizontal: layout.screenGutter,
    gap: spacing[2],
    paddingBottom: spacing[2],
  },
  note: {
    ...typography.bodySmall,
    color: colors.text.tertiary,
  },
}))
