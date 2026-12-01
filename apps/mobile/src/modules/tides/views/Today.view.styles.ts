import { StyleSheet } from 'react-native'
import { sizes, spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const GREETING_FONT_SCALE_CEILING = sizes.fontScaleCeiling.todayGreeting

export const stylesFor = byScheme((colors) => StyleSheet.create({
  root: {
    flex: 1,
  },
  headerInner: {
    paddingHorizontal: spacing[6],
    paddingTop: spacing[5],
    paddingBottom: spacing[2],
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing[4],
  },
  headerLead: {
    flex: 1,
  },
  greeting: {
    ...typography.display,
    color: colors.text.primary,
  },
  body: {
    flex: 1,
  },
}))
