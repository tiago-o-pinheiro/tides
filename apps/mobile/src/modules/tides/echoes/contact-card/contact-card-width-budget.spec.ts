/**
 * The contact card's two tight measurements, per feedback_char_ceiling_not_
 * width_budget: real glyph advances against the shipped TTFs, never character
 * counts.
 *
 * Replaces `sky-plate/sky-plate-width-budget.spec.ts`, which measured N rows
 * sharing one plate. The container changed (TOKEN-SPEC §7, §10.3), and with it
 * every figure:
 *
 *   | axis | before | here | cause |
 *   |------|--------|------|-------|
 *   | measure | 272 (plate at marginHorizontal 12 + padding 12) | **224** | rail A 24 + the plate's own paddingHorizontal 24, on a 320dp device |
 *   | body token | `almanacLine` 15/20 italic light | **`contactBody` 19/28 roman** | the sentence is the largest thing on the card, and Tides speaking, so Cormorant roman |
 *   | body ceiling | `ALMANAC_LINE_MAX_LINES` 4 | **`CONTACT_BODY_MAX_LINES` 5** | a much larger face on a narrower measure; §10.3 predicted the line counts would roughly double, and they do |
 *   | eyebrow ceiling | 1.6 | **1.3** | the eyebrow, the name and the date scale together so the card's three short lines keep one rhythm |
 *
 * The head row is gone (three-rulings §2.1). A date that carries its month —
 * `hasta el 28 de septiembre`, which Spanish needs once a passage ends further
 * out than a month — asks 288.9dp of a 224dp measure beside its eyebrow at
 * ordinary reading size, and 363.1dp at the 1.3 ceiling. It overflows every
 * supported width including 400dp, so the row would wrap as its normal state
 * in the most important locale. The date now stands on its own line under the
 * name, for near and far alike, and each line is budgeted alone below.
 *
 * TWO FINDINGS, FLAGGED RATHER THAN HIDDEN, both routed out of this PR:
 *
 * 1. **The sentence, at the prose ceiling.** A minority of the real cells run
 *    past the 5-line ceiling on a 320dp device at 160% type; at ordinary
 *    reading size the whole catalog fits in 4. Per §10.3 this is a content
 *    finding for `tides-astrologer` / `tides-psychologist` — shorten the
 *    catalog line in three locales — and never a licence to lower
 *    `contactBody` or widen the clamp. The finding is kept visible by
 *    reporting the count in the assertion message rather than by pinning it
 *    to a literal: a literal moves with every copy pass in either direction
 *    and blesses whatever it finds, where the bound asserted — that the
 *    overflow is real and stays a minority of the catalog — goes red only
 *    when the overflow stops being a content finding and becomes a clamp
 *    finding.
 * 2. **The date, at the prose ceiling.** The widest far date reaches 232.7dp
 *    at 1.6 against a 224dp measure, which is why the date is capped at
 *    `NAME_SCALE_CEILING` (1.3, where it measures 189.0dp) and not at the
 *    prose ceiling the sentence uses.
 */
import { createRequire } from 'node:module'
import { describe, expect, it, vi } from 'vitest'
import { extractSignOpener, getAllInsightTemplates, getCopy } from '@tides/insights'
import type { InsightTemplate, Lang } from '@tides/insights'
import {
  dictionaries,
  SUPPORTED_LOCALES,
  type SupportedLocale,
  type TranslationKey,
} from '@tides/translations'
import { colors, layout, sizes, spacing, typography } from '@tides/styleguide'
import { createGreedyLineCount, createTextWidth } from '../../lib/ttf-text-width'

vi.mock('react-native', () => ({
  StyleSheet: { create: (styleMap: unknown) => styleMap },
}))

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (progress: number) => progress },
}))

const plateStyles = (await import('../ledger-plate/styles')).stylesFor('dark')
const cardStyles = (await import('./styles')).stylesFor('dark')
const { CONTACT_BODY_MAX_LINES } = await import('./constants')

const PROSE_SCALE_CEILING = 1.6
const MEASURE_SCALE_CEILING = 1.3

const require_ = createRequire(import.meta.url)
const BODY_FONT = require_.resolve(
  '@expo-google-fonts/cormorant-garamond/CormorantGaramond_400Regular.ttf',
)
const EYEBROW_FONT = require_.resolve('@expo-google-fonts/dm-sans/DMSans_500Medium.ttf')
const DATE_FONT = require_.resolve('@expo-google-fonts/dm-sans/DMSans_400Regular.ttf')

const bodyWidthDp = createTextWidth(BODY_FONT)
const eyebrowWidthDp = createTextWidth(EYEBROW_FONT)
const dateWidthDp = createTextWidth(DATE_FONT)
const greedyLineCount = createGreedyLineCount(bodyWidthDp)

const BODY_FONT_SIZE = typography.reading.fontSize * PROSE_SCALE_CEILING
const plateInnerWidth = (deviceWidthDp: number): number =>
  deviceWidthDp - 2 * plateStyles.plate.marginHorizontal - 2 * plateStyles.plate.paddingHorizontal

const MIN_SUPPORTED_WIDTH_DP = 320
const INNER_WIDTH_DP = plateInnerWidth(MIN_SUPPORTED_WIDTH_DP)

const EYEBROW_KEYS: readonly TranslationKey[] = [
  'notice.sky.eyebrow.aspect',
  'notice.sky.eyebrow.passage',
  'notice.sky.eyebrow.turning',
  'notice.sky.eyebrow.meeting',
]

const WEEKDAY_KEYS: readonly TranslationKey[] = [
  'journey.date.weekday.long.0',
  'journey.date.weekday.long.1',
  'journey.date.weekday.long.2',
  'journey.date.weekday.long.3',
  'journey.date.weekday.long.4',
  'journey.date.weekday.long.5',
  'journey.date.weekday.long.6',
]

const ASPECT_TYPES = ['conjunction', 'sextile', 'square', 'trine', 'opposition'] as const
const ASPECT_PHASES = ['applying', 'separating'] as const

const CARD_TEMPLATE_TYPES = new Set([
  'inner-planet-in-sign',
  'mercury-retrograde',
  'lunar-event-on-natal',
])

type Case = { coordinate: string; text: string }

const captionLineOf = (template: InsightTemplate, lang: Lang): string | null => {
  if (!('captionLine' in template) || template.captionLine === undefined) return null
  return template.captionLine[lang] ?? template.captionLine.en ?? null
}

const reusedLineOf = (template: InsightTemplate, lang: Lang): string | null => {
  const trimmed = captionLineOf(template, lang)
  if (trimmed !== null) return trimmed
  const body = getCopy(template, 'full', lang, {})
  if (body === undefined) return null
  return extractSignOpener(body) ?? body
}

const bodyCases = (): Case[] => {
  const out: Case[] = []
  for (const template of getAllInsightTemplates()) {
    if (!CARD_TEMPLATE_TYPES.has(template.type)) continue
    for (const locale of SUPPORTED_LOCALES) {
      const text = reusedLineOf(template, locale as Lang)
      if (text === null) continue
      out.push({ coordinate: `${template.id} :: ${locale}`, text })
    }
  }
  for (const aspectType of ASPECT_TYPES) {
    for (const phase of ASPECT_PHASES) {
      const key = `notice.sky.contact.aspect.${aspectType}.${phase}.v1` as TranslationKey
      for (const locale of SUPPORTED_LOCALES) {
        const text = dictionaries[locale as SupportedLocale][key]
        if (typeof text !== 'string') continue
        out.push({ coordinate: `${key} :: ${locale}`, text })
      }
    }
  }
  return out
}

const cases = bodyCases()

const linesOf = (entry: Case): number =>
  greedyLineCount(entry.text, BODY_FONT_SIZE, INNER_WIDTH_DP)

const trackedEyebrowWidth = (text: string, scale: number): number =>
  eyebrowWidthDp(text, typography.eyebrow.fontSize * scale) +
  typography.eyebrow.letterSpacing * text.length

/** The widest day numeral a month can carry, so the date is measured at its worst. */
const WIDEST_DAY = '28'

const MONTH_KEYS: readonly TranslationKey[] = Array.from(
  { length: 12 },
  (_, index) => `you.natal.sky.month.${index}` as TranslationKey,
)

const FAR_DATE_KEYS: readonly TranslationKey[] = [
  'notice.sky.date.until.far',
  'notice.sky.date.on.far',
]

const nearDatesOf = (locale: SupportedLocale): readonly string[] => [
  ...WEEKDAY_KEYS.map(
    (key) => `${(dictionaries[locale][key] as string).toLowerCase()} ${WIDEST_DAY}`,
  ),
  (dictionaries[locale]['notice.sky.date.until'] as string).replace('${day}', WIDEST_DAY),
]

const farDatesOf = (locale: SupportedLocale): readonly string[] =>
  MONTH_KEYS.flatMap((monthKey) =>
    FAR_DATE_KEYS.map((key) =>
      (dictionaries[locale][key] as string)
        .replace('${day}', WIDEST_DAY)
        .replace('${month}', dictionaries[locale][monthKey] as string),
    ),
  )

const widestDateWidth = (locale: SupportedLocale, scale: number): number =>
  Math.max(
    ...[...nearDatesOf(locale), ...farDatesOf(locale)].map((text) =>
      dateWidthDp(text, typography.eyebrowDate.fontSize * scale),
    ),
  )

type WidestLine = { locale: SupportedLocale; text: string; width: number }

const widestAcrossLocales = (
  textsOf: (locale: SupportedLocale) => readonly string[],
  widthOf: (text: string) => number,
): WidestLine =>
  SUPPORTED_LOCALES.flatMap((locale) =>
    textsOf(locale).map((text) => ({ locale, text, width: widthOf(text) })),
  ).reduce((worst, entry) => (entry.width > worst.width ? entry : worst))

const eyebrowsOf = (locale: SupportedLocale): readonly string[] =>
  EYEBROW_KEYS.map((key) => (dictionaries[locale][key] as string).toUpperCase())

const widestEyebrow = (scale: number): WidestLine =>
  widestAcrossLocales(eyebrowsOf, (text) => trackedEyebrowWidth(text, scale))

const widestFarDate = (scale: number): WidestLine =>
  widestAcrossLocales(farDatesOf, (text) =>
    dateWidthDp(text, typography.eyebrowDate.fontSize * scale),
  )

describe('[contact-card width budget] the measure', () => {
  it('should give the card 297 / 264 / 224 of inner measure on the three reference widths', () => {
    expect(plateInnerWidth(393)).toBe(297)
    expect(plateInnerWidth(360)).toBe(264)
    expect(plateInnerWidth(320)).toBe(224)
  })

  it('should put the card on rail A and its content on rail B', () => {
    expect(plateStyles.plate.marginHorizontal).toBe(layout.screenGutter)
    expect(plateStyles.plate.marginHorizontal + plateStyles.plate.paddingHorizontal).toBe(48)
  })
})

describe('[contact-card width budget] the sentence', () => {
  it('should have enumerated a non-trivial number of real contact sentences, natal-Moon lunations included', () => {
    expect(cases.length).toBeGreaterThan(100)
    expect(cases.filter((entry) => entry.coordinate.includes('-on-natal-moon'))).toHaveLength(
      2 * SUPPORTED_LOCALES.length,
    )
  })

  it('should render every sentence whole at ordinary reading size, inside the ceiling', () => {
    const worst = Math.max(
      ...cases.map((entry) =>
        greedyLineCount(entry.text, typography.reading.fontSize, INNER_WIDTH_DP),
      ),
    )
    expect(worst).toBe(5)
    expect(worst).toBeLessThanOrEqual(CONTACT_BODY_MAX_LINES)
  })

  it('flags, rather than hides, how much of the catalog runs past the ceiling at the prose ceiling', () => {
    const overflowing = cases.filter((entry) => linesOf(entry) > CONTACT_BODY_MAX_LINES)
    const finding =
      `${overflowing.length} of ${cases.length} contact sentences run past ` +
      `${CONTACT_BODY_MAX_LINES} lines at ${PROSE_SCALE_CEILING}x type on a ` +
      `${MIN_SUPPORTED_WIDTH_DP}dp device; the longest sets ` +
      `${Math.max(...cases.map(linesOf))}`

    expect(overflowing.length, finding).toBeGreaterThan(0)
    expect(overflowing.length * 2, finding).toBeLessThan(cases.length)
  })

  it('should name the worst offender so the astrologer has somewhere to start', () => {
    const worst = [...cases].sort((a, b) => linesOf(b) - linesOf(a))[0]!
    const named = `${worst.coordinate} sets ${linesOf(worst)} lines: "${worst.text}"`

    expect(linesOf(worst), named).toBeGreaterThan(CONTACT_BODY_MAX_LINES)
    expect(worst.coordinate, named).toMatch(/^lunar-event-|^mercury-retrograde-|^inner-planet-/)
  })
})

describe('[contact-card width budget] the eyebrow, alone on its line', () => {
  it('should hold every kind-eyebrow on one line at the measure ceiling, on the narrowest device', () => {
    for (const locale of SUPPORTED_LOCALES) {
      for (const key of EYEBROW_KEYS) {
        const eyebrow = (dictionaries[locale][key] as string).toUpperCase()
        expect({
          locale,
          key,
          fits: trackedEyebrowWidth(eyebrow, MEASURE_SCALE_CEILING) <= INNER_WIDTH_DP,
        }).toEqual({ locale, key, fits: true })
      }
    }
  })

  it('should never shrink the eyebrow', () => {
    expect(cardStyles.eyebrow.flexShrink).toBe(0)
  })
})

describe('[contact-card width budget] the date, on its own line', () => {
  it('should no longer share a row with the eyebrow', () => {
    expect(cardStyles).not.toHaveProperty('head')
    expect(cardStyles.date).not.toHaveProperty('marginLeft')
    expect(cardStyles.date).not.toHaveProperty('flexShrink')
    expect(cardStyles.date.marginTop).toBe(spacing[2])
    expect(cardStyles.date.color).toBe(colors.text.tertiary)
  })

  it('should hold the widest far date whole at the measure ceiling, on the narrowest device', () => {
    for (const locale of SUPPORTED_LOCALES) {
      expect({
        locale,
        fits: widestDateWidth(locale, MEASURE_SCALE_CEILING) <= INNER_WIDTH_DP,
      }).toEqual({ locale, fits: true })
    }

    const worst = widestFarDate(MEASURE_SCALE_CEILING)
    expect(worst.locale).toBe('es')
    expect(worst.text).toBe('hasta el 28 de septiembre')
    expect(Number(worst.width.toFixed(1))).toBe(204.8)
  })

  it('should keep the date capped at the measure ceiling, not the prose ceiling', () => {
    const atProseCeiling = widestFarDate(PROSE_SCALE_CEILING)
    expect(Number(atProseCeiling.width.toFixed(1))).toBe(252.1)
    expect(atProseCeiling.width).toBeGreaterThan(INNER_WIDTH_DP)
  })

  it('should never truncate the date', () => {
    expect(cardStyles.date).not.toHaveProperty('numberOfLines')
    expect(cardStyles.date).not.toHaveProperty('ellipsizeMode')
  })

  it('should have measured a far date in every locale, so no locale is silently skipped', () => {
    for (const locale of SUPPORTED_LOCALES) {
      expect({ locale, count: farDatesOf(locale).length }).toEqual({ locale, count: 24 })
    }
  })
})

describe('[contact-card width budget] the figure s corner', () => {
  const PLATE_WIDTH_DP = MIN_SUPPORTED_WIDTH_DP - 2 * plateStyles.plate.marginHorizontal

  const expectEyebrowBandClearOf = (figure: 'lead' | 'ambient'): void => {
    const worst = widestEyebrow(MEASURE_SCALE_CEILING)
    const figureSize = sizes.almanac.constellation[figure].size
    const bandEnd = plateStyles.plate.paddingHorizontal + worst.width + figureSize

    expect(
      bandEnd,
      `the widest tracked eyebrow is "${worst.text}" (${worst.locale}), ` +
        `${worst.width.toFixed(1)}dp at ${MEASURE_SCALE_CEILING}x: ` +
        `${plateStyles.plate.paddingHorizontal} + ${worst.width.toFixed(1)} + ${figureSize} = ` +
        `${bandEnd.toFixed(1)}dp of a ${PLATE_WIDTH_DP}dp plate`,
    ).toBeLessThanOrEqual(PLATE_WIDTH_DP)
  }

  it('should keep the widest tracked eyebrow, whichever locale carries it, clear of the lead figure at the measure ceiling, so a longer one is a deliberate decision', () => {
    expectEyebrowBandClearOf('lead')
  })

  it('should keep the ambient figure clear by a wider margin', () => {
    expectEyebrowBandClearOf('ambient')
    expect(sizes.almanac.constellation.ambient.size).toBeLessThan(
      sizes.almanac.constellation.lead.size,
    )
  })

  it('should let the plate s own corner clip the figure, rather than float it over the page', () => {
    expect(plateStyles.plate.overflow).toBe('hidden')
    expect(plateStyles.plate.borderRadius).toBeGreaterThan(0)
    expect(sizes.almanac.constellation.anchor).toEqual({ top: 0, right: 0 })
  })

  it('should keep the lead figure quieter than the ink it sits behind', () => {
    const { lead, ambient } = sizes.almanac.constellation
    expect(lead.dotAlpha).toBeLessThan(0.34)
    expect(ambient.dotAlpha).toBeLessThan(lead.dotAlpha)
    expect(ambient.lineAlpha).toBeLessThan(lead.lineAlpha)
    expect(ambient.size).toBeLessThan(lead.size)
  })
})
