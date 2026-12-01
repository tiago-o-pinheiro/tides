import { StyleSheet } from 'react-native'
import { opacity, radius, sizes, spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
    minHeight: sizes.touchTarget.min,
    paddingLeft: spacing[4],
    paddingRight: spacing[5],
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.material.hairlineCreamStrong,
    backgroundColor: colors.material.cardWashPress,
  },
  disabled: {
    opacity: opacity.disabled,
  },
  label: typography.action,
}))
