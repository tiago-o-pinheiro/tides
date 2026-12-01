import { StyleSheet } from 'react-native'
import { FONT_FAMILIES, layout, radius, spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors, scheme) => StyleSheet.create({
  list: {
    flexDirection: 'column',
  },
  pressable: {
    position: 'relative',
  },
  wash: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: layout.screenGutter - spacing[3],
    right: layout.screenGutter - spacing[3],
    borderRadius: radius.lg,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing[4],
    minHeight: 52,
    paddingVertical: spacing[3],
    paddingHorizontal: layout.screenGutter,
  },
  textColumn: {
    flex: 1,
    minWidth: 0,
  },
  label: {
    ...typography.body,
    color: colors.text.secondary,
  },
  labelSelected: {
    color: colors.text.primary,
    ...(scheme === 'light' ? { fontFamily: FONT_FAMILIES.secondaryMedium } : {}),
  },
  note: {
    ...typography.label,
    color: colors.text.tertiary,
    marginTop: spacing[1],
  },
  dotColumn: {
    width: 12,
    alignItems: 'center',
    paddingTop: spacing[2],
    flexShrink: 0,
  },
}))
