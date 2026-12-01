import { StyleSheet } from 'react-native'
import { layout, spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) =>
  StyleSheet.create({
    root: { flex: 1 },
    content: { paddingHorizontal: layout.screenGutter },
    cover: { marginHorizontal: -layout.screenGutter },
      head: { marginTop: spacing[5] },
    range: { ...typography.eyebrowDate, color: colors.text.tertiary },
    title: { ...typography.title2, color: colors.text.primary, marginTop: spacing[2] },
    plate: { marginTop: spacing[6] },
    paragraph: { ...typography.voice, color: colors.text.primary },
    paragraphGap: { marginTop: spacing[4] },
  }),
)
