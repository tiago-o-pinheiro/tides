import { StyleSheet } from 'react-native'
import { layout, spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const detailScrollBottomInset = spacing[7]

export const stylesFor = byScheme((colors) => StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
    paddingTop: spacing[2],
    paddingHorizontal: layout.screenGutter,
    paddingBottom: spacing[3],
  },
  crumb: {
    ...typography.eyebrow,
    color: colors.text.tertiary,
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingTop: spacing[2],
    paddingBottom: detailScrollBottomInset,
  },
  titleWrap: {
    paddingHorizontal: layout.screenGutter,
    paddingBottom: spacing[5],
  },
  title: {
    ...typography.title2,
    color: colors.text.primary,
  },
  aside: {
    ...typography.body,
    color: colors.text.secondary,
    marginTop: spacing[4],
  },
  textCentered: {
    textAlign: 'center',
  },
}))
