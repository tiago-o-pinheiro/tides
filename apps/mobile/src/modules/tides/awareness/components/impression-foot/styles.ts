import { StyleSheet } from 'react-native'
import { sizes, spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export type FootAlign = 'center' | 'start'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  foot: {
    alignSelf: 'stretch',
    alignItems: 'center',
  },
  footStart: {
    alignItems: 'flex-start',
  },
  evidenceRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'center',
    columnGap: spacing[2],
    maxWidth: sizes.text.contentMeasure,
  },
  evidenceRowStart: {
    justifyContent: 'flex-start',
  },
  evidenceGlyph: {
    width: sizes.glyph.moonInline,
    height: sizes.glyph.moonInline,
  },
  evidence: {
    ...typography.label,
    fontVariant: ['tabular-nums'],
    color: colors.text.tertiary,
    textAlign: 'center',
    flexShrink: 1,
  },
  evidenceStart: {
    textAlign: 'left',
    color: colors.text.tertiaryOnSurface,
  },
  slot: {
    alignSelf: 'stretch',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing[4],
    minHeight: sizes.touchTarget.min,
  },
  slotStart: {
    alignItems: 'flex-start',
  },
}))
