import { StyleSheet } from 'react-native'
import { spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  title: {
    ...typography.title3,
    color: colors.text.measure,
    textAlign: 'center',
  },
  line: {
    ...typography.voiceSmall,
    color: colors.text.secondary,
    marginTop: spacing[2],
    textAlign: 'center',
  },
  action: {
    marginTop: spacing[5],
    alignItems: 'center',
  },
}))
