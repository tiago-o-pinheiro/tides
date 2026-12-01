import { StyleSheet } from 'react-native'
import { typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  eyebrow: {
    ...typography.eyebrow,
    color: colors.text.tertiary,
    textAlign: 'center',
  },
}))
