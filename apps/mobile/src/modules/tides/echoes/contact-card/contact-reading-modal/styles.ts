import { StyleSheet } from 'react-native'
import { spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  eyebrow: {
    ...typography.eyebrow,
    color: colors.text.tertiary,
    textAlign: 'center',
  },
  name: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    rowGap: spacing[1],
    marginTop: spacing[3],
  },
  nameText: {
    ...typography.body,
    color: colors.text.measure,
    textAlign: 'center',
  },
  middleGlyph: {
    marginHorizontal: spacing[2],
  },
  date: {
    ...typography.eyebrowDate,
    color: colors.text.tertiary,
    textAlign: 'center',
    marginTop: spacing[2],
  },
}))
