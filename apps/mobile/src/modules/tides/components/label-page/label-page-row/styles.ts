import { StyleSheet } from 'react-native'
import { layout, sizes, spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) =>
  StyleSheet.create({
    row: {
      minHeight: sizes.plateRow.minHeight,
      paddingVertical: spacing[4],
      paddingHorizontal: layout.group.pad,
      gap: spacing[1],
    },
    wash: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: colors.material.cardWashPress,
    },
    divider: {
      position: 'absolute',
      top: 0,
      left: layout.group.pad,
      right: 0,
      height: 1,
      backgroundColor: colors.surface.divider,
    },
    meta: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'baseline',
      justifyContent: 'space-between',
      columnGap: spacing[3],
    },
    date: {
      ...typography.eyebrowDate,
      color: colors.text.tertiaryOnSurface,
      fontVariant: ['tabular-nums'],
    },
    mood: {
      ...typography.journeyMoodWord,
      color: colors.text.primary,
    },
    quote: {
      ...typography.reading,
      color: colors.text.primary,
    },
  }),
)
