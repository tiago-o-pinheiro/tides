import { StyleSheet } from 'react-native'
import { layout, opacity, radius, sizes, spacing, typography } from '@tides/styleguide'
import { byScheme } from '../../theme'

export const stylesFor = byScheme((colors) =>
  StyleSheet.create({
    clip: {
      borderRadius: radius['2xl'],
      overflow: 'hidden',
    },
    header: {
      paddingTop: spacing[5],
      paddingHorizontal: layout.group.pad,
      paddingBottom: spacing[2],
    },
    footer: {
      paddingHorizontal: layout.group.pad,
      paddingTop: spacing[3],
      paddingBottom: spacing[5],
    },
    row: {
      minHeight: sizes.plateRow.minHeight,
      paddingVertical: spacing[4],
      paddingLeft: layout.group.pad,
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing[3],
    },
    rowWithControl: {
      paddingRight: spacing[4],
    },
    rowPlain: {
      paddingRight: layout.group.pad,
    },
    leading: {
      marginRight: spacing[1],
      justifyContent: 'center',
    },
    text: {
      flex: 1,
      minWidth: 0,
      gap: spacing[1],
    },
    label: {
      ...typography.body,
      color: colors.text.primary,
    },
    title: {
      ...typography.title4,
      color: colors.text.primary,
    },
    sub: {
      ...typography.label,
      color: colors.text.tertiaryOnSurface,
    },
    dateSub: {
      ...typography.eyebrowDate,
      color: colors.text.tertiary,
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
    disabled: {
      opacity: opacity.disabled,
    },
  }),
)
