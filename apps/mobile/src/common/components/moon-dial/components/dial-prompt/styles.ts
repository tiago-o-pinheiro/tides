import { StyleSheet } from 'react-native'
import { typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  text: {
    ...typography.dialPrompt,
    color: colors.text.tertiary,
    textAlign: 'center',
  },
}))
