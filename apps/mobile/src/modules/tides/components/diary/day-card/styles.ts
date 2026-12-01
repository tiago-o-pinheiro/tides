import { StyleSheet } from 'react-native'
import { layout, radius, sizes, spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) =>
  StyleSheet.create({
    row: {
      paddingBottom: layout.group.cardGap,
      marginHorizontal: layout.screenGutter,
    },
    anniversaryRow: {
      paddingTop: spacing[6],
      paddingBottom: layout.group.cardGap,
      marginHorizontal: layout.screenGutter,
    },
    plateRow: {
      flexDirection: 'row',
      alignItems: 'center',
      columnGap: sizes.cellImage.thumbGap,
      padding: spacing[3],
    },
    anniversaryPlateRow: {
      flexDirection: 'row',
      alignItems: 'center',
      columnGap: spacing[3],
      padding: spacing[6],
    },
    body: {
      flex: 1,
    },
    headRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      columnGap: spacing[3],
      rowGap: spacing[1],
    },
    eyebrow: {
      ...typography.eyebrowDate,
      color: colors.text.tertiary,
      flexShrink: 1,
    },
    moodGroup: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing[2],
      flexShrink: 1,
    },
    moodSwatch: {
      width: sizes.diary.moodDot,
      height: sizes.diary.moodDot,
      borderRadius: radius.full,
    },
    mood: {
      ...typography.journeyMoodWord,
      color: colors.text.secondary,
      flexShrink: 1,
    },
    title: {
      ...typography.title4,
      color: colors.text.primary,
      marginTop: spacing[2],
    },
    labels: {
      flexDirection: 'row',
      alignItems: 'center',
      columnGap: sizes.miniLabel.gap,
      marginTop: spacing[2],
      overflow: 'hidden',
    },
    label: {
      flexShrink: 0,
    },
    lastLabel: {
      flexShrink: 1,
      minWidth: 0,
    },
  }),
)
