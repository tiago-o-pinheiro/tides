import { StyleSheet } from 'react-native'
import { radius, sizes, spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  backdropPressable: {
    flex: 1,
  },
  fill: {
    flex: 1,
  },
  warmTint: {
    backgroundColor: colors.material.overlay,
    opacity: 0.85,
  },
  centerWrap: {
    flex: 1,
    paddingHorizontal: spacing[6],
  },
  scroll: {
    flex: 1,
    width: '100%',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing[8],
  },
  column: {
    width: '100%',
    maxWidth: sizes.text.contentMeasure,
    alignItems: 'center',
  },
  glyphWrap: {
    alignItems: 'center',
  },
  title: {
    ...typography.title1,
    color: colors.text.primary,
    textAlign: 'center',
    marginTop: spacing[6],
  },
  opening: {
    ...typography.voice,
    color: colors.text.primary,
    textAlign: 'center',
    marginTop: spacing[4],
  },
  depthGroup: {
    alignItems: 'center',
  },
  depth: {
    ...typography.voice,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  depthFirst: {
    marginTop: spacing[7],
  },
  depthNext: {
    marginTop: spacing[4],
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: radius.full,
    backgroundColor: colors.sage.emph,
    marginTop: spacing[4],
  },
  after: {
    ...typography.bodySmall,
    color: colors.text.tertiary,
    textAlign: 'center',
    marginTop: spacing[7],
  },
  ctaWrap: {
    marginTop: spacing[8],
  },
}))
