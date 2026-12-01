import { StyleSheet } from 'react-native'
import { layout, radius, spacing } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

const pool = {
  borderRadius: radius['2xl'],
  overflow: 'hidden',
  marginHorizontal: layout.screenGutter,
} as const

export const stylesFor = byScheme((colors) => StyleSheet.create({
  plate: {
    ...pool,
    backgroundColor: colors.surface.card,
    paddingHorizontal: spacing[6],
    paddingTop: spacing[5],
    paddingBottom: spacing[5],
  },
  plateRaised: {
    ...pool,
    backgroundColor: colors.surface.raised,
    paddingHorizontal: spacing[6],
    paddingTop: spacing[8],
    paddingBottom: spacing[8],
  },
}))
