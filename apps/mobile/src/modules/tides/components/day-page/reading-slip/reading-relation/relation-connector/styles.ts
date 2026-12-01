import { StyleSheet } from 'react-native'
import { radius, sizes } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

const { diameter, margin, joinDot } = sizes.relationConnector

export const stylesFor = byScheme((colors) => StyleSheet.create({
  circle: {
    width: diameter,
    height: diameter,
    borderRadius: diameter / 2,
    backgroundColor: colors.surface.chip,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginVertical: margin,
  },
  down: {
    transform: [{ rotate: '90deg' }],
  },
  join: {
    width: joinDot,
    height: joinDot,
    borderRadius: radius.full,
    backgroundColor: colors.text.secondary,
  },
}))
