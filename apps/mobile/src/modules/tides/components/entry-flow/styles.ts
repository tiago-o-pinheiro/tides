import { StyleSheet } from 'react-native'
import { spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 60,
  },
  noteWrap: {
    paddingHorizontal: spacing[6],
  },
  noteInput: {
    ...typography.reading,
    minHeight: 140,
    color: colors.text.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.material.hairlineCreamStrong,
    paddingBottom: spacing[1],
    textAlignVertical: 'top',
  },
  noteEllipsisWrap: {
    alignSelf: 'flex-end',
    marginTop: spacing[1],
    paddingRight: spacing[2],
  },
  noteEllipsisOverlay: {
    position: 'absolute',
    right: spacing[6] + spacing[2],
    bottom: spacing[2],
  },
  noteEllipsis: {
    ...typography.cardEllipsis,
    color: colors.text.tertiary,
  },
}))
