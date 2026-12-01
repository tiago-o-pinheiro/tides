import { StyleSheet } from 'react-native'
import { elevationBy, radius, sizes, spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

const capsule = sizes.composer.capsule

export const stylesFor = byScheme((colors, scheme) => StyleSheet.create({
  capsule: {
    ...elevationBy[scheme].card,
    minHeight: capsule.height,
    borderRadius: radius.xl,
    borderTopWidth: 1,
    borderTopColor: colors.surface.edge,
    backgroundColor: colors.surface.card,
  },
  clip: {
    minHeight: capsule.height,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.xl,
    overflow: 'hidden',
  },
  hugging: {
    alignSelf: 'flex-start',
  },
  half: {
    flex: 1,
    minHeight: capsule.height,
    flexDirection: 'row',
    alignItems: 'center',
  },
  moodHalf: {
    gap: spacing[3],
    paddingHorizontal: spacing[4],
  },
  hugHalf: {
    flex: 0,
  },
  placeHalf: {
    paddingHorizontal: spacing[4],
  },
  divider: {
    width: capsule.dividerWidth,
    height: capsule.dividerHeight,
    backgroundColor: colors.surface.divider,
  },
  moodText: {
    ...typography.journeyMoodWord,
    flexShrink: 1,
  },
  placeText: {
    ...typography.bodySmall,
    flexShrink: 1,
    color: colors.text.secondary,
  },
}))
