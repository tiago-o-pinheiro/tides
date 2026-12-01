import { StyleSheet } from 'react-native'
import { layout, sizes, spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) =>
  StyleSheet.create({
    row: {
      minHeight: sizes.plateRow.minHeight,
      justifyContent: 'center',
    },
    content: {
      paddingVertical: spacing[4],
      paddingHorizontal: layout.group.pad,
    },
    divider: {
      position: 'absolute',
      top: 0,
      left: layout.group.pad,
      right: 0,
      height: 1,
      backgroundColor: colors.surface.divider,
    },
    wash: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: colors.material.cardWashPress,
    },
    labelRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    label: {
      ...typography.label,
      color: colors.text.secondary,
    },
    title: {
      ...typography.title4,
      marginTop: spacing[1],
      color: colors.text.primary,
    },
    sub: {
      ...typography.label,
      marginTop: spacing[1],
      color: colors.text.tertiaryOnSurface,
    },
  }),
)
