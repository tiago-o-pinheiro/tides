import { StyleSheet } from 'react-native'
import { layout, radius, sizes, spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

const { grabber } = sizes.settings

export const stylesFor = byScheme((colors) => StyleSheet.create({
  container: {
    flexShrink: 0,
    paddingTop: spacing[3],
  },
  grabberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: grabber.gap,
    paddingBottom: spacing[3],
  },
  grabberDot: {
    width: grabber.dot,
    height: grabber.dot,
    borderRadius: radius.full,
    backgroundColor: colors.ink.rule,
  },
  grabberBar: {
    width: grabber.barWidth,
    height: grabber.barHeight,
    borderRadius: radius.xs,
    backgroundColor: colors.ink.rule,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: spacing[3],
    paddingHorizontal: layout.screenGutter,
  },
  titleWrap: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    ...typography.title2,
    color: colors.text.primary,
  },
  done: {
    ...typography.bodySmall,
    fontVariant: ['tabular-nums'],
    color: colors.text.tertiary,
    minWidth: sizes.touchTarget.min,
    paddingVertical: spacing[3],
    textAlign: 'right',
  },
}))
