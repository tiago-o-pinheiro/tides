import { StyleSheet } from 'react-native'
import { natalWheelBy, typography } from '@tides/styleguide'
import { alpha } from '@tides/utils'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors, scheme) => {
  const wheel = natalWheelBy[scheme]
  return StyleSheet.create({
    overlay: {
      ...StyleSheet.absoluteFillObject,
    },
    mark: {
      position: 'absolute',
      alignItems: 'center',
      justifyContent: 'center',
    },
    signInk: {
      color: alpha(colors.text.primary, wheel.ink.sign),
    },
    bodyInk: {
      color: alpha(colors.text.primary, wheel.ink.body),
    },
    axisLabel: {
      ...typography.label,
      color: alpha(colors.text.primary, wheel.ink.axisMark),
    },
  })
})
