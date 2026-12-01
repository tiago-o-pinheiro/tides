import { StyleSheet } from 'react-native'
import { sizes, spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  container: {
    marginTop: spacing[4],
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing[2],
    justifyContent: 'flex-start',
  },
  text: {
    flex: 1,
    minWidth: 0,
    overflow: 'hidden',
    ...typography.voiceSmall,
    color: colors.text.secondary,
  },
  action: {
    minWidth: sizes.touchTarget.min,
    height: sizes.touchTarget.min,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
}))
