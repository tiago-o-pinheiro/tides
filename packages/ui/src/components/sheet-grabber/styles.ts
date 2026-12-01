import { StyleSheet } from 'react-native'
import { radius, sizes, spacing } from '@tides/styleguide'
import { byScheme } from '../../theme'

const { grabber } = sizes.settings

const inkFor = byScheme((colors) => colors.ink.rule)

export const stylesFor = byScheme((_colors, scheme) => {
  const ink = inkFor(scheme)
  return StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: grabber.gap,
      paddingBottom: spacing[3],
    },
    dot: {
      width: grabber.dot,
      height: grabber.dot,
      borderRadius: radius.full,
      backgroundColor: ink,
    },
    bar: {
      width: grabber.barWidth,
      height: grabber.barHeight,
      borderRadius: radius.xs,
      backgroundColor: ink,
    },
  })
})
