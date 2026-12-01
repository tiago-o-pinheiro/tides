import { StyleSheet } from 'react-native'
import { layout, spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    paddingHorizontal: layout.screenGutter,
    paddingTop: spacing[4],
  },
  back: {
    alignSelf: 'flex-start',
    marginBottom: spacing[4],
  },
  header: { gap: spacing[1] },
  eyebrow: { ...typography.eyebrow, color: colors.text.tertiary },
  title: { ...typography.title1, color: colors.text.primary },
  sub: { ...typography.body, color: colors.text.secondary },
}))
