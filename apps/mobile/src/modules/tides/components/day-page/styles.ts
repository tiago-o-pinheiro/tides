import { StyleSheet } from 'react-native'
import { layout, sizes, spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  root: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: layout.screenGutter,
  },
  cover: {
    marginHorizontal: -layout.screenGutter,
  },
  eyebrowOnCover: {
    marginTop: spacing[4],
  },
  eyebrow: {
    ...typography.eyebrowDate,
    color: colors.text.tertiary,
  },
  underEyebrow: {
    marginTop: spacing[3],
  },
  saved: {
    ...typography.label,
    color: colors.text.tertiary,
    marginTop: spacing[3],
  },
  title: {
    ...typography.title2,
    color: colors.text.primary,
    marginTop: spacing[6],
  },
  group: {
    marginTop: spacing[6],
    gap: spacing[3],
  },
  kept: {
    marginTop: spacing[6],
  },
  off: {
    ...typography.body,
    color: colors.text.tertiary,
    marginTop: spacing[8],
  },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingTop: sizes.onboardingFooterFalloff,
  },
  footerGround: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    top: sizes.onboardingFooterFalloff,
    backgroundColor: colors.background.base,
  },
  footerContent: {
    paddingHorizontal: layout.screenGutter,
  },
  thread: {
    marginTop: spacing[6],
  },
}))
