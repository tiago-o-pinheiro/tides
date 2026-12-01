import { StyleSheet } from 'react-native'
import { layout, spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  face: { flex: 1 },
  scroll: { flex: 1 },
  content: {
    flexGrow: 1,
    paddingHorizontal: layout.screenGutter,
    paddingTop: spacing[4],
    paddingBottom: spacing[4],
  },
  context: { ...typography.voice, color: colors.text.primary },
  paragraph: { color: colors.text.tertiaryOnSurface },
  question: { marginTop: spacing[6] },
  field: {
    ...typography.reading,
    flexGrow: 1,
    padding: 0,
    marginTop: spacing[6],
    color: colors.text.primary,
    textAlignVertical: 'top',
  },
  notes: { paddingHorizontal: layout.screenGutter, paddingBottom: spacing[2], gap: spacing[2] },
  note: { ...typography.bodySmall, color: colors.text.tertiary },
  actions: { flex: 1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
}))
