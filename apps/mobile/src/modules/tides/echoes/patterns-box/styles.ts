import { StyleSheet } from 'react-native'
import { spacing } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme(() => StyleSheet.create({
  body: {
    gap: spacing[3],
  },
}))
