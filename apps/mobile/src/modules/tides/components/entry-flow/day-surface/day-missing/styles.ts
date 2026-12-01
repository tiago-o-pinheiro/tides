import { StyleSheet } from 'react-native'
import { layout, spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  root: {
    flex: 1,
  },
  body: {
    paddingHorizontal: layout.screenGutter,
    paddingTop: spacing[6],
    gap: spacing[4],
  },
  line: {
    ...typography.voiceSmall,
    color: colors.text.secondary,
  },
  action: {
    alignItems: 'flex-start',
  },
}))
