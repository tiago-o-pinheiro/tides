import { StyleSheet } from 'react-native'
import { layout, radius, spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background.base,
  },
  closeRow: {
    position: 'absolute',
    left: layout.screenGutter,
    top: 0,
    zIndex: 2,
  },
  shell: {
    flex: 1,
    paddingHorizontal: layout.screenGutter,
  },
  content: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {},
  eyebrow: {
    ...typography.eyebrow,
    color: colors.text.tertiary,
  },
  promise: {
    ...typography.paywallPromise,
    color: colors.text.primary,
    marginTop: spacing[3],
  },
  trial: {
    ...typography.voiceSmall,
    color: colors.text.secondary,
    marginTop: spacing[5],
  },
  stanza: {
    marginTop: spacing[8],
    gap: spacing[3],
  },
  stanzaLine: {
    ...typography.voiceSmall,
    color: colors.text.secondary,
  },
  packages: {
    marginTop: spacing[13],
    gap: spacing[10],
  },
  plansBlock: {
    marginTop: spacing[13],
  },
  plansUnreachable: {
    ...typography.label,
    color: colors.text.tertiary,
  },
  plansRetry: {
    marginTop: spacing[5],
    alignItems: 'flex-start',
  },
  well: {
    width: '100%',
    marginTop: spacing[13],
  },
  ctaRim: {
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.material.hairlineCream,
  },
  error: {
    ...typography.body,
    color: colors.text.secondary,
    marginTop: spacing[3],
    textAlign: 'center',
  },
  disclosure: {
    ...typography.body,
    color: colors.text.secondary,
    marginTop: spacing[3],
    textAlign: 'center',
  },
  restoreWrap: {
    marginTop: spacing[5],
    alignItems: 'center',
  },
  restoreMessage: {
    ...typography.body,
    color: colors.text.secondary,
    marginTop: spacing[3],
    textAlign: 'center',
  },
  legalWrap: {
    marginTop: spacing[4],
    alignItems: 'center',
  },
  legal: {
    ...typography.label,
    color: colors.text.placeholder,
    textAlign: 'center',
  },
  legalDivider: {
    height: 1,
    alignSelf: 'stretch',
    backgroundColor: colors.material.hairlineCream,
    marginTop: spacing[4],
  },
  legalLinks: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[4],
    marginTop: spacing[4],
  },
  legalDot: {
    ...typography.label,
    color: colors.text.placeholder,
  },
}))
