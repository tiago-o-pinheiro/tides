import { StyleSheet } from 'react-native'
import { typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  line: {
    ...typography.voiceSmall,
    color: colors.text.tertiary,
    textAlign: 'center',
  },
}))
