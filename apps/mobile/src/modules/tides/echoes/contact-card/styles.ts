import { StyleSheet } from 'react-native'
import { spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  wash: {
    marginHorizontal: -spacing[6],
    paddingHorizontal: spacing[6],
    marginVertical: -spacing[5],
    paddingVertical: spacing[5],
  },
  eyebrow: {
    ...typography.eyebrow,
    color: colors.text.secondary,
    flexShrink: 0,
  },
  date: {
    ...typography.eyebrowDate,
    color: colors.text.tertiary,
    marginTop: spacing[2],
    textAlign: 'left',
  },
  name: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    rowGap: spacing[1],
    marginTop: spacing[3],
  },
  nameText: {
    ...typography.body,
    color: colors.text.measure,
  },
  planetGlyph: {
    marginRight: spacing[2],
  },
  middleGlyph: {
    marginHorizontal: spacing[2],
  },
  body: {
    ...typography.reading,
    color: colors.text.measure,
    marginTop: spacing[3],
  },
}))
