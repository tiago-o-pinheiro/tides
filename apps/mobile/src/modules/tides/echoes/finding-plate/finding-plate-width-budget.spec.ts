/**
 * The finding's one measurement, per feedback_char_ceiling_not_width_budget:
 * real glyph advances against the shipped TTF, never character counts.
 *
 * The plate is `AlmanacPlate variant="raised"`, whose horizontal padding was
 * brought to 24 so the body shares the page's 48pt text column with every
 * other plate — the figures below are that column's, and the pins move if the
 * rail does.
 *
 * `pattern-moon-sign` is the only family that interpolates, so it is measured
 * against the widest sign name each locale can produce rather than its
 * template. The widest translated sign still sets the substitution case;
 * the current direct copy wraps within six lines at the prose ceiling on a
 * 393dp device.
 */
import { createRequire } from 'node:module'
import { describe, expect, it, vi } from 'vitest'
import { interpolateSign, PATTERN_COPY } from '@tides/patterns'
import {
  dictionaries,
  SUPPORTED_LOCALES,
  type SupportedLocale,
  type TranslationKey,
} from '@tides/translations'
import { layout, typography } from '@tides/styleguide'
import { createGreedyLineCount, createTextWidth } from '../../lib/ttf-text-width'
import { SIGN_KEY } from '../../tides.layout'

vi.mock('react-native', () => ({
  StyleSheet: { create: (styleMap: unknown) => styleMap },
}))

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (progress: number) => progress },
}))

const plateStyles = (await import('../ledger-plate/styles')).stylesFor('dark')
const { FINDING_BODY_MAX_LINES } = await import('./constants')

const MOON_SIGN_TEMPLATE_ID = 'pattern-moon-sign'
const PROSE_SCALE_CEILING = 1.6
const MIN_SUPPORTED_WIDTH_DP = 320
const REFERENCE_WIDTH_DP = 393

const require_ = createRequire(import.meta.url)
const BODY_FONT = require_.resolve(
  '@expo-google-fonts/cormorant-garamond/CormorantGaramond_400Regular.ttf',
)
const EYEBROW_FONT = require_.resolve('@expo-google-fonts/dm-sans/DMSans_500Medium.ttf')

const bodyWidthDp = createTextWidth(BODY_FONT)
const eyebrowWidthDp = createTextWidth(EYEBROW_FONT)
const greedyLineCount = createGreedyLineCount(bodyWidthDp)

const trackedEyebrowWidth = (text: string, scale: number): number =>
  eyebrowWidthDp(text, typography.eyebrow.fontSize * scale) +
  typography.eyebrow.letterSpacing * text.length

const plateInnerWidth = (deviceWidthDp: number): number =>
  deviceWidthDp -
  2 * plateStyles.plateRaised.marginHorizontal -
  2 * plateStyles.plateRaised.paddingHorizontal

const SIGN_VAR_KEYS: readonly TranslationKey[] = Object.values(SIGN_KEY)

const widestSign = (locale: SupportedLocale): string =>
  SIGN_VAR_KEYS.map((key) => dictionaries[locale][key]).sort(
    (a, b) => bodyWidthDp(b, typography.reading.fontSize) - bodyWidthDp(a, typography.reading.fontSize),
  )[0]!

type Case = { coordinate: string; text: string }

const bodyCases = (): Case[] => {
  const out: Case[] = []
  for (const [templateId, variants] of Object.entries(PATTERN_COPY)) {
    for (const [variant, leaf] of Object.entries(variants)) {
      for (const locale of SUPPORTED_LOCALES) {
        const body = leaf.body[locale]
        if (body === undefined) continue
        out.push({
          coordinate: `${templateId}.${variant} :: ${locale}`,
          text:
            templateId === MOON_SIGN_TEMPLATE_ID ? interpolateSign(body, widestSign(locale)) : body,
        })
      }
    }
  }
  return out
}

const cases = bodyCases()

const worstLineCount = (deviceWidthDp: number, scale: number): number =>
  Math.max(
    ...cases.map((entry) =>
      greedyLineCount(
        entry.text,
        typography.reading.fontSize * scale,
        plateInnerWidth(deviceWidthDp),
      ),
    ),
  )

describe('[finding-plate width budget] the measure', () => {
  it('should stand the body on the same 48pt text column as every other plate', () => {
    expect(plateStyles.plateRaised.marginHorizontal).toBe(layout.screenGutter)
    expect(
      plateStyles.plateRaised.marginHorizontal + plateStyles.plateRaised.paddingHorizontal,
    ).toBe(48)
    expect(plateInnerWidth(REFERENCE_WIDTH_DP)).toBe(297)
    expect(plateInnerWidth(MIN_SUPPORTED_WIDTH_DP)).toBe(224)
  })
})

describe('[finding-plate width budget] the body', () => {
  it('should have enumerated every shipped pattern body in all four locales', () => {
    expect(Object.keys(PATTERN_COPY)).toHaveLength(13)
    expect(cases).toHaveLength(28 * SUPPORTED_LOCALES.length)
  })

  it('should render every body whole at ordinary reading size, well inside the ceiling', () => {
    expect(worstLineCount(REFERENCE_WIDTH_DP, 1)).toBe(4)
    expect(worstLineCount(MIN_SUPPORTED_WIDTH_DP, 1)).toBe(5)
  })

  it('should render every body whole at the 160% prose ceiling too — the clamp fires on nobody', () => {
    expect(worstLineCount(REFERENCE_WIDTH_DP, PROSE_SCALE_CEILING)).toBe(6)
    expect(worstLineCount(MIN_SUPPORTED_WIDTH_DP, PROSE_SCALE_CEILING)).toBe(9)
    expect(worstLineCount(MIN_SUPPORTED_WIDTH_DP, PROSE_SCALE_CEILING)).toBeLessThanOrEqual(
      FINDING_BODY_MAX_LINES,
    )
  })
})

describe('[finding-plate width budget] the eyebrow', () => {
  it('should hold every locale on its one line, on the narrowest device, at the prose ceiling', () => {
    for (const locale of SUPPORTED_LOCALES) {
      const eyebrow = dictionaries[locale]['notice.patterns.eyebrow']
      expect(eyebrow).toBe(eyebrow.toUpperCase())
      expect(
        trackedEyebrowWidth(eyebrow, PROSE_SCALE_CEILING),
        `${eyebrow} :: ${locale}`,
      ).toBeLessThan(plateInnerWidth(MIN_SUPPORTED_WIDTH_DP))
    }
  })
})
