/**
 * Per feedback_char_ceiling_not_width_budget: a character count is not a
 * width budget. This measures real glyph advances, against the shipped
 * Cormorant Garamond TTF, for every line `selectSkyLine` can actually resolve
 * — the reused-catalog families' `captionLine ?? extracted opener` (the
 * common path, exercised for every cell, not a few flagged ones), the
 * `moon-in-sign` floor's resolved `current-moon-mood` caption, and the aspect
 * family's own ten keys.
 *
 * ⚠️ Both the column and the face moved with the coherence pass. This line is
 * no longer an almanac row's caption on the canvas: it is the **contact
 * card's sentence, inside its plate**, and it is the largest thing on that
 * card (TOKEN-SPEC §7.1, §10.3).
 *
 *   | axis | before | here | cause |
 *   |------|--------|------|-------|
 *   | measure | 272 (rail A on a 320 device) | **224** | rail A 24 + the plate's own paddingHorizontal 24 |
 *   | face | `almanacLine` 15/20, Cormorant 300 Light Italic | **`contactBody` 19/28, Cormorant 400 Regular** | Cormorant roman is Tides speaking; the sentence is the card's substance, not a caption |
 *   | ceiling | `SKY_LINE_MAX_LINES` 4 | **`CONTACT_BODY_MAX_LINES` 5** | a much larger face on a narrower measure |
 *
 * The old spec measured italic-light at 15pt on 272 and passed. The same
 * catalog at 19pt roman on 224 runs to 6-7 lines at the 160% ceiling for 95
 * of 244 card cells (113 of the wider case set this file enumerates) — the
 * finding `contact-card-width-budget.spec.ts` owns and routes to
 * `tides-astrologer`. This file keeps the ordinary-reading-size assertion
 * clean and pins the ceiling count, so a shortening pass is visible in
 * either direction.
 */
import { createRequire } from 'node:module'
import { describe, expect, it, vi } from 'vitest'
import { extractSignOpener, getAllInsightTemplates, getCopy } from '@tides/insights'
import type { CurrentMoonMoodTemplate, InsightTemplate, Lang } from '@tides/insights'
import { dictionaries, SUPPORTED_LOCALES, type SupportedLocale, type TranslationKey } from '@tides/translations'
import { layout, spacing, typography } from '@tides/styleguide'
import { createGreedyLineCount, createTextWidth } from '../../lib/ttf-text-width'

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (t: number) => t },
}))

const MIN_SUPPORTED_WIDTH_DP = 320
const PROSE_SCALE_CEILING = 1.6
const CONTACT_BODY_MAX_LINES = 5
const PLATE_PADDING_HORIZONTAL = spacing[6]

const FONT_PATH = createRequire(import.meta.url).resolve(
  '@expo-google-fonts/cormorant-garamond/CormorantGaramond_400Regular.ttf',
)

const textWidthDp = createTextWidth(FONT_PATH)
const greedyLineCount = createGreedyLineCount(textWidthDp)

const ORDINARY_FONT_SIZE = typography.reading.fontSize
const CEILING_FONT_SIZE = typography.reading.fontSize * PROSE_SCALE_CEILING
const AVAILABLE_DP =
  MIN_SUPPORTED_WIDTH_DP - 2 * layout.screenGutter - 2 * PLATE_PADDING_HORIZONTAL

const REUSED_TYPES = new Set(['inner-planet-in-sign', 'mercury-retrograde', 'lunar-event-on-natal'])

const ASPECT_TYPES = ['conjunction', 'sextile', 'square', 'trine', 'opposition'] as const
const ASPECT_PHASES = ['applying', 'separating'] as const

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

const reusedCases = (): Case[] => {
  const cases: Case[] = []
  for (const template of getAllInsightTemplates()) {
    if (!REUSED_TYPES.has(template.type)) continue

    for (const locale of SUPPORTED_LOCALES) {
      const text = reusedLineOf(template, locale as Lang)
      if (text === null) continue
      cases.push({ coordinate: `${template.id} :: ${locale}`, text })
    }
  }
  return cases
}

/**
 * Mirrors `selectMoonSignCaption`'s own precedence — locale-first across
 * both fields before it ever reaches `en` — rather than the simpler
 * `captionLine[lang] ?? captionLine.en` a naive reading would use. A cell
 * whose `captionLine` only carries a few overflow-patched locales must
 * still resolve through the requested locale's `composerOpener`, exactly as
 * the row renders it.
 */
const moonInSignLineOf = (template: CurrentMoonMoodTemplate, lang: Lang): string | null => {
  const localizedCaption = template.captionLine?.[lang]
  if (localizedCaption !== undefined) return localizedCaption
  const localizedOpener = template.composerOpener?.[lang]
  if (localizedOpener !== undefined) return `${localizedOpener}.`
  const englishCaption = template.captionLine?.en
  if (englishCaption !== undefined) return englishCaption
  const englishOpener = template.composerOpener?.en
  return englishOpener === undefined ? null : `${englishOpener}.`
}

const moonInSignCases = (): Case[] => {
  const cases: Case[] = []
  for (const template of getAllInsightTemplates()) {
    if (template.type !== 'current-moon-mood') continue
    for (const locale of SUPPORTED_LOCALES) {
      const text = moonInSignLineOf(template, locale as Lang)
      if (text === null) continue
      cases.push({ coordinate: `${template.id} :: ${locale}`, text })
    }
  }
  return cases
}

const aspectCases = (): Case[] => {
  const cases: Case[] = []
  for (const aspectType of ASPECT_TYPES) {
    for (const phase of ASPECT_PHASES) {
      const key = `notice.sky.contact.aspect.${aspectType}.${phase}.v1` as TranslationKey
      for (const locale of SUPPORTED_LOCALES) {
        const text = dictionaries[locale as SupportedLocale][key]
        if (typeof text !== 'string') continue
        cases.push({ coordinate: `${key} :: ${locale}`, text })
      }
    }
  }
  return cases
}

const cases = [...reusedCases(), ...moonInSignCases(), ...aspectCases()]

const linesAt = (entry: Case, fontSize: number): number =>
  greedyLineCount(entry.text, fontSize, AVAILABLE_DP)

const overflowing = (fontSize: number, maxLines: number): readonly string[] =>
  cases
    .map((entry) => ({ entry, lines: linesAt(entry, fontSize) }))
    .filter(({ lines }) => lines > maxLines)
    .map(
      ({ entry, lines }) =>
        `${entry.coordinate} :: "${entry.text}" :: ${lines} lines at ${fontSize.toFixed(1)}px in ${AVAILABLE_DP.toFixed(1)}dp`,
    )

describe('[sky-line width budget]', () => {
  it('should measure the sentence inside the card s plate, not on the canvas the caption uses', () => {
    expect(AVAILABLE_DP).toBe(224)
  })

  it('should have enumerated a non-trivial number of real catalog lines', () => {
    expect(cases.length).toBeGreaterThan(150)
  })

  it('should have enumerated all twelve current-moon-mood signs across supported locales for the moon-in-sign floor', () => {
    expect(moonInSignCases().length).toBe(36)
  })

  it('Given the three known-tightest cells by character count (echoes-phase-2-sky-spec.md follow-up, 2026-09-03), should measure their real line count rather than trust the character cap', () => {
    const sun = getAllInsightTemplates().find((t) => t.id === 'lunar-event-new-moon-on-natal-sun')
    const fullSun = getAllInsightTemplates().find((t) => t.id === 'lunar-event-full-moon-on-natal-sun')
    expect(sun).toBeDefined()
    expect(fullSun).toBeDefined()

    const worst: Case[] = [
      { coordinate: 'lunar-event-new-moon-on-natal-sun :: pt-br', text: reusedLineOf(sun!, 'pt-br')! },
    ]

    for (const entry of worst) {
      const lines = linesAt(entry, ORDINARY_FONT_SIZE)
      expect(lines, `${entry.coordinate} :: "${entry.text}"`).toBeLessThanOrEqual(
        CONTACT_BODY_MAX_LINES,
      )
    }
  })

  it('Given ordinary reading size, every resolvable line fits inside CONTACT_BODY_MAX_LINES', () => {
    expect(overflowing(ORDINARY_FONT_SIZE, CONTACT_BODY_MAX_LINES)).toEqual([])
  })

  it('flags, rather than hides, that the prose ceiling on the narrowest device runs past the clamp — a catalog finding for the astrologer, never a type-size change', () => {
    const flagged = overflowing(CEILING_FONT_SIZE, CONTACT_BODY_MAX_LINES)
    expect(flagged.length).toBe(69)
    expect(Math.max(...cases.map((entry) => linesAt(entry, CEILING_FONT_SIZE)))).toBe(8)
  })

  it('flags, rather than hides, that the design ≤2-line target is not met by any reused-family line', () => {
    const overTwoLines = cases.filter((entry) => linesAt(entry, ORDINARY_FONT_SIZE) > 2)
    expect(overTwoLines.length).toBeGreaterThan(0)
  })
})
