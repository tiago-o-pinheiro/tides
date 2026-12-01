import { StyleSheet } from 'react-native'
import { layout, radius, sizes, spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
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
  rowInner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing[4],
    minHeight: sizes.touchTarget.min,
    paddingVertical: spacing[3],
    paddingHorizontal: layout.screenGutter,
  },
  rowIndented: {
    paddingLeft: layout.screenGutter + sizes.settings.rowIndent,
  },
  textColumn: {
    flex: 1,
    minWidth: 0,
    gap: spacing[1],
  },
  label: {
    ...typography.body,
    color: colors.text.primary,
  },
  labelIndented: {
    ...typography.body,
    color: colors.text.primary,
  },
  labelClay: {
    color: colors.destructive.ink,
  },
  felt: {
    ...typography.label,
    color: colors.text.tertiary,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  valueDotWrap: {
    transform: [{ translateY: -1 }],
  },
  value: {
    ...typography.bodySmall,
    color: colors.text.secondary,
    fontVariant: ['tabular-nums'],
  },
  valueMuted: {
    color: colors.text.tertiary,
  },
  sub: {
    ...typography.label,
    color: colors.text.tertiary,
  },
  subFelt: {
    ...typography.label,
    color: colors.text.tertiary,
  },
  subFailed: {
    color: colors.destructive.inkMuted,
  },
  stateNote: {
    ...typography.label,
    color: colors.destructive.inkMuted,
  },
  controlColumn: {
    flexShrink: 0,
    paddingTop: spacing[1],
    alignItems: 'center',
    minHeight: sizes.touchTarget.min,
    flexDirection: 'row',
    gap: spacing[3],
  },
}))
