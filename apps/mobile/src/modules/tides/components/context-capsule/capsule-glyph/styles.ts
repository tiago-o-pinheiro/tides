import { StyleSheet } from 'react-native'
import { spacing } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme(() => StyleSheet.create({
  before: {
    flexShrink: 0,
    marginRight: spacing[2],
  },
  after: {
    flexShrink: 0,
  },
}))
