import { StyleSheet } from 'react-native'
import { layout, spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  item: {
    paddingHorizontal: layout.screenGutter,
  },
  ack: {
    ...typography.body,
    color: colors.text.tertiary,
  },
  impression: {
    ...typography.voiceSmall,
    color: colors.text.tertiary,
  },
  restore: {
    alignSelf: 'flex-start',
    marginTop: spacing[1],
  },
}))
