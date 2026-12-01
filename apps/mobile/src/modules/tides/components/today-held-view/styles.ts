import { StyleSheet } from 'react-native'
import { spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  held: {
    flex: 1,
    paddingHorizontal: spacing[6],
    paddingTop: spacing[4],
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[6],
  },
  orbBlock: {
    alignItems: 'center',
  },
  orbBox: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  caption: {
    alignItems: 'center',
  },
  eyebrow: {
    ...typography.eyebrow,
    color: colors.text.tertiary,
    marginBottom: spacing[2],
  },
  word: {
    ...typography.moodWord,
    color: colors.text.primary,
    textAlign: 'center',
  },
  waitSlot: {
    alignSelf: 'stretch',
    alignItems: 'center',
    justifyContent: 'center',
  },
}))
