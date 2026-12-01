import { StyleSheet } from 'react-native'
import { spacing } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme(() => StyleSheet.create({
  groups: {
    gap: spacing[4],
  },
}))
