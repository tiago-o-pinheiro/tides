import { StyleSheet } from 'react-native'
import { radius, sizes, spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) =>
  StyleSheet.create({
    placeholder: {
      height: sizes.you.headerImage,
      borderTopLeftRadius: radius['2xl'],
      borderTopRightRadius: radius['2xl'],
      backgroundColor: colors.surface.well,
    },
    body: {
      paddingHorizontal: spacing[5],
      paddingTop: spacing[4],
      paddingBottom: spacing[5],
      gap: spacing[1],
    },
    name: {
      ...typography.title2,
      color: colors.text.primary,
    },
    sub: {
      ...typography.body,
      color: colors.text.secondary,
    },
  }),
)
