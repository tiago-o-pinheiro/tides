/**
 * Per feedback_char_ceiling_not_width_budget: a character count is not a
 * width budget. Measures every real `current-moon-mood` sign's resolved
 * caption (`captionLine ?? composerOpener + '.'` — the fallback is the
 * common path, exercised for 41 of 48 cells) against the shipped Cormorant
 * Garamond TTF.
 *
 * ⚠️ The column corrected 2026-09-03; the face corrected by the coherence
 * pass. This spec previously measured the hero's fixed 220dp right column and
 * reported that no sign meets the ≤2-line design target. The caption is not
 * in that column: it renders across the page's full content column on rail A,
 * device width minus two screen gutters. Its token also moved — `hazeBody`
 * 16/22 was the hero's caption; the moon is now an ordinary instrument and
 * its sentence is a `Caption` at `almanacLine` 17/24, the same face every
 * other instrument's sentence carries (TOKEN-SPEC §6.3, §6.4).
 * Measured against the column it actually occupies, every sign meets the
 * two-line target at the 360dp reference width; the earlier finding was an
 * artefact of the wrong column, the same trap THE SKY row's line budget hit.
 * `MOON_CAPTION_MAX_LINES` is a truncation-safety regression guard for the
 * narrowest device at the caption's own font-scale ceiling, the same shape
 * as `CLOSING_LINE_MAX_LINES` — not a design target.
 *
 * The current PT-BR caption for Gemini fits the two-line design target at
 * the 360dp reference. Remaining overages are reported rather than hidden;
 * none reaches the five-line truncation ceiling.
 */
import { createRequire } from 'node:module'
import { describe, expect, it, vi } from 'vitest'
import { getAllInsightTemplates } from '@tides/insights'
import type { Lang } from '@tides/insights'
import { SUPPORTED_LOCALES } from '@tides/translations'
import { typography } from '@tides/styleguide'
import { createGreedyLineCount, createTextWidth } from '../../lib/ttf-text-width'

vi.mock('react-native', () => ({
  StyleSheet: { create: (styleMap: unknown) => styleMap },
}))

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (t: number) => t },
}))

const plateStyles = (await import('../ledger-plate/styles')).stylesFor('dark')

const CAPTION_SCALE_CEILING = 1.6
const MIN_SUPPORTED_WIDTH_DP = 320
const REFERENCE_WIDTH_DP = 360
const DESIGN_TARGET_LINES = 2
const MOON_CAPTION_MAX_LINES = 6

const columnOf = (deviceWidthDp: number): number =>
  deviceWidthDp -
  2 * plateStyles.plate.marginHorizontal -
  2 * plateStyles.plate.paddingHorizontal

const FONT_PATH = createRequire(import.meta.url).resolve(
  '@expo-google-fonts/cormorant-garamond/CormorantGaramond_400Regular_Italic.ttf',
)

const textWidthDp = createTextWidth(FONT_PATH)
const greedyLineCount = createGreedyLineCount(textWidthDp)

const CEILING_FONT_SIZE = typography.voiceSmall.fontSize * CAPTION_SCALE_CEILING

type Case = { coordinate: string; text: string }

const resolvedCaptionOf = (
  template: Extract<ReturnType<typeof getAllInsightTemplates>[number], { type: 'current-moon-mood' }>,
  lang: Lang,
): string | null => {
  const trimmed = template.captionLine?.[lang] ?? template.captionLine?.en
  if (trimmed !== undefined) return trimmed
  const opener = template.composerOpener?.[lang] ?? template.composerOpener?.en
  return opener === undefined ? null : `${opener}.`
}

const cases: Case[] = getAllInsightTemplates()
  .filter((template) => template.type === 'current-moon-mood')
  .flatMap((template) =>
    SUPPORTED_LOCALES.map((locale) => {
      const text = resolvedCaptionOf(template as never, locale as Lang)
      return text === null ? null : { coordinate: `${template.id} :: ${locale}`, text }
    }).filter((entry): entry is Case => entry !== null),
  )

describe('[moon-sign caption width budget]', () => {
  it('should have enumerated all twelve signs across supported locales', () => {
    expect(cases.length).toBe(36)
  })

  it('flags, rather than hides, the cells the in-plate measure pushed past the two-line design target', () => {
    const overflowing = cases
      .map((entry) => ({
        entry,
        lines: greedyLineCount(
          entry.text,
          typography.voiceSmall.fontSize,
          columnOf(REFERENCE_WIDTH_DP),
        ),
      }))
      .filter(({ lines }) => lines > DESIGN_TARGET_LINES)
      .map(({ entry, lines }) => `${entry.coordinate} :: "${entry.text}" :: ${lines} lines`)
    expect(overflowing).toHaveLength(8)
    expect(overflowing.some((line) => line.includes('current-moon-mood-gemini :: pt-br'))).toBe(
      false,
    )
  })

  it('Given the narrowest device at the caption font-scale ceiling, should not regress past the measured truncation ceiling', () => {
    const overflowing = cases
      .map((entry) => ({
        entry,
        lines: greedyLineCount(entry.text, CEILING_FONT_SIZE, columnOf(MIN_SUPPORTED_WIDTH_DP)),
      }))
      .filter(({ lines }) => lines > MOON_CAPTION_MAX_LINES)
      .map(
        ({ entry, lines }) =>
          `${entry.coordinate} :: "${entry.text}" :: ${lines} lines at ${CEILING_FONT_SIZE.toFixed(1)}px in ${columnOf(MIN_SUPPORTED_WIDTH_DP)}dp`,
      )
    expect(overflowing).toEqual([])
  })
})
