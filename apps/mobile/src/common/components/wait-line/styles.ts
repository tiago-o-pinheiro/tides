import { StyleSheet } from 'react-native'
import { opacity, typography } from '@tides/styleguide'
import { alpha } from '@tides/utils'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  line: {
    ...typography.voiceSmall,
    color: alpha(colors.text.primary, opacity.wait.floor),
    textAlign: 'center',
  },
  lineStart: {
    textAlign: 'left',
  },
}))
