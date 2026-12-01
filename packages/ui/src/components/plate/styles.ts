import { StyleSheet } from 'react-native'
import { elevationBy, radius, spacing } from '@tides/styleguide'
import { byScheme } from '../../theme'

export const stylesFor = byScheme((colors, scheme) => {
  const shell = {
    borderRadius: radius['2xl'],
    borderTopWidth: 1,
    borderTopColor: colors.surface.edge,
  } as const
  return StyleSheet.create({
    card: {
      ...shell,
      ...elevationBy[scheme].card,
      backgroundColor: colors.surface.card,
      padding: spacing[5],
    },
    raised: {
      ...shell,
      ...elevationBy[scheme].raised,
      backgroundColor: colors.surface.raised,
      padding: spacing[6],
    },
    flush: {
      padding: 0,
    },
  })
})
