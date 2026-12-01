import { StyleSheet } from 'react-native'
import { spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) =>
  StyleSheet.create({
    content: { padding: spacing[5] },
    eyebrow: { ...typography.eyebrow, color: colors.text.tertiaryOnSurface },
    title: { ...typography.title4, color: colors.text.primary, marginTop: spacing[2] },
    body: { ...typography.body, color: colors.text.secondary, marginTop: spacing[2] },
    actions: { gap: spacing[4], marginTop: spacing[4], alignItems: 'flex-start' },
  }),
)
