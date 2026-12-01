/**
 * Per feedback_char_ceiling_not_width_budget: §8.3's "invitation title 40,
 * line 90" is a character ceiling, not a width budget. This measures real
 * glyph advances against the shipped Cormorant Garamond italic TTF, in the
 * column the invitation actually renders into — rail A, the frame that holds
 * all three states of the top slot at one height so it does not jump between
 * them.
 *
 * Two separate guarantees: the design target holds at the 360dp reference the
 * verdict states its widths at; the clamp is a truncation-safety ceiling
 * measured at the narrowest supported device and the role's own font-scale
 * ceiling, so no locale is ever cut mid-sentence. The measure gained back the
 * plate's 2×28 of padding when the plate went, so both are looser than they
 * were, never tighter.
 */
import { createRequire } from 'node:module'
import { describe, expect, it, vi } from 'vitest'
import { dictionaries, SUPPORTED_LOCALES } from '@tides/translations'
import { typography } from '@tides/styleguide'
import { createGreedyLineCount, createTextWidth } from '../../../lib/ttf-text-width'
import { INVITATION_LINE_MAX_LINES, INVITATION_TITLE_MAX_LINES } from './constants'

vi.mock('react-native', () => ({
  StyleSheet: { create: (styleMap: unknown) => styleMap },
}))

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (progress: number) => progress },
}))

const { styles: frameStyles } = await import('../reading-slot-frame/styles')

const MIN_SUPPORTED_WIDTH_DP = 320
const REFERENCE_WIDTH_DP = 360
const PROSE_SCALE_CEILING = 1.6
const DESIGN_TARGET_LINES = 3

const italicWidthDp = createTextWidth(
  createRequire(import.meta.url).resolve(
    '@expo-google-fonts/cormorant-garamond/CormorantGaramond_400Regular_Italic.ttf',
  ),
)
const lineCount = createGreedyLineCount(italicWidthDp)

const columnOf = (deviceWidthDp: number): number =>
  deviceWidthDp - 2 * frameStyles.frame.paddingHorizontal

const titleOf = (locale: (typeof SUPPORTED_LOCALES)[number]): string =>
  dictionaries[locale]['eco.preview.horoscope.title']

const lineOf = (locale: (typeof SUPPORTED_LOCALES)[number]): string =>
  dictionaries[locale]['eco.preview.horoscope.invitation']

describe('[ReadingInvitation] the block the composition budgets for', () => {
  it.each(SUPPORTED_LOCALES)(
    'Given %s, should set the title inside the design target at the reference width',
    (locale) => {
      expect(
        lineCount(titleOf(locale), typography.title3.fontSize, columnOf(REFERENCE_WIDTH_DP)),
      ).toBeLessThanOrEqual(DESIGN_TARGET_LINES)
    },
  )

  it.each(SUPPORTED_LOCALES)(
    'Given %s, should set the invitation inside the design target at the reference width',
    (locale) => {
      expect(
        lineCount(lineOf(locale), typography.voiceSmall.fontSize, columnOf(REFERENCE_WIDTH_DP)),
      ).toBeLessThanOrEqual(DESIGN_TARGET_LINES)
    },
  )
})

describe('[ReadingInvitation] the clamps never cut a sentence', () => {
  it.each(SUPPORTED_LOCALES)(
    'Given %s at the font-scale ceiling on the narrowest device, should keep the title inside its clamp',
    (locale) => {
      expect(
        lineCount(
          titleOf(locale),
          typography.title3.fontSize * PROSE_SCALE_CEILING,
          columnOf(MIN_SUPPORTED_WIDTH_DP),
        ),
      ).toBeLessThanOrEqual(INVITATION_TITLE_MAX_LINES)
    },
  )

  it.each(SUPPORTED_LOCALES)(
    'Given %s at the font-scale ceiling on the narrowest device, should keep the invitation inside its clamp',
    (locale) => {
      expect(
        lineCount(
          lineOf(locale),
          typography.voiceSmall.fontSize * PROSE_SCALE_CEILING,
          columnOf(MIN_SUPPORTED_WIDTH_DP),
        ),
      ).toBeLessThanOrEqual(INVITATION_LINE_MAX_LINES)
    },
  )
})
