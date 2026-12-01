import { StyleSheet } from 'react-native'
import { radius, sizes, spacing } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const styles = StyleSheet.create({
  block: {
    gap: spacing[3],
  },
})

export const tileStylesFor = byScheme((colors) =>
  StyleSheet.create({
    tile: {
      width: sizes.you.essayTile,
      height: sizes.you.essayTile,
      borderRadius: radius.lg,
      backgroundColor: colors.surface.chip,
      alignItems: 'center',
      justifyContent: 'center',
    },
  }),
)
