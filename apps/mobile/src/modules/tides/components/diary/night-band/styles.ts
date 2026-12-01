import { StyleSheet } from 'react-native'
import { layout, radius, spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) =>
  StyleSheet.create({
    row: {
      paddingBottom: layout.group.cardGap,
    },
    band: {
      marginHorizontal: layout.screenGutter,
      padding: spacing[4],
      borderRadius: radius.xl,
      backgroundColor: colors.band.night,
    },
    headRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing[3],
    },
    eyebrow: {
      ...typography.eyebrowDate,
      color: colors.text.tertiaryOnSurface,
      flexShrink: 1,
    },
    word: {
      ...typography.journeyMoodWord,
      color: colors.text.secondary,
      flexShrink: 1,
    },
    door: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing[2],
      flexShrink: 1,
    },
    doorLabel: {
      ...typography.action,
      color: colors.text.secondary,
      flexShrink: 1,
      textAlign: 'right',
    },
    text: {
      ...typography.readingSmall,
      color: colors.text.secondary,
      marginTop: spacing[2],
    },
  }),
)
