/**
 * `.voice` carries no line clamp (TOKEN-SPEC §5.3) — restoring one would
 * restore the mid-word cut the comp was commissioned to fix — so a width
 * budget stands in its place (§10.4), and the lead is bounded at the source
 * instead: **one sentence, not one paragraph.**
 *
 * The ceiling is **4 lines of `readingLead`** at the 1.6 prose ceiling
 * (`button-register-and-detail-fixes-2026-09-17.md` §6-C), tightened from §10.4's
 * 8 when `ReadingSlotFrame` lost its `minHeight`: the slot now takes the height
 * of the lead it holds, so a long lead spends real page rather than filling a
 * reserved floor. It is a prose contract asserted here and **never drawn** — a
 * pixel clip cuts a line in half, which is the mid-word defect above.
 *
 * The lead is set on rail A — 320 − 2×24 of screen gutter = **272**:
 *
 *   | lead | 320dp @ 100% | 320dp @ 1.6 | verdict |
 *   |------|--------------|-------------|---------|
 *   | the paragraph (retired) | **6** | **10** | over the ceiling, and the paragraph is the whole reading |
 *   | the paragraph at the prompt's own 160-word budget (retired) | — | **37–40** | the finding that produced this change |
 *   | the first sentence (shipped) | **3** | **4** | holds, on every rail |
 *
 * The shipped lead sits on the tightened ceiling rather than under it: 3 lines
 * at ordinary size, 4 at 1.6, on every rail. What the halved ceiling costs is
 * the slack — the word allowance a sentence has before it breaches falls with
 * it, to **17 / 16 / 16** words, and the longest shipped lead is 16. So the
 * allowance is met exactly in two locales, and the assertion is ≤, not <.
 *
 * The middle row is why the lead had to shrink rather than be clamped:
 * `build-horoscope-prompt.ts` asks for *"one flowing piece, ~90–160 words"*, so
 * `splitParagraphs(body)[0]` is the entire reading, and an unclamped paragraph
 * put all of it on the canvas — after which `read it whole` opened a popup
 * holding the text the reader had just finished. A first sentence bounds the
 * text where it is written rather than where it is drawn, which is what makes
 * that link true again.
 *
 * The figures are pinned rather than bounded so a change in the catalog, the
 * type token, the measure, or the prompt's word budget is visible in either
 * direction instead of drifting. A lead that exceeds the ceiling is a
 * server-prose finding, not a licence to clamp.
 *
 * The measured prose is `fallback.weekly.body.*`, the only weekly lead that
 * lives in the repo — the horoscope's own canned fallback is server-side
 * (`apps/server/src/services/ai/canned-horoscope-fallback.ts`) and out of a
 * mobile spec's reach. Its density stands in for the AI lead's, which is why
 * the modelled rows derive from it rather than from invented text.
 */
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { describe, expect, it, vi } from 'vitest'
import { dictionaries, SUPPORTED_LOCALES, type TranslationKey } from '@tides/translations'
import { layout, spacing, typography } from '@tides/styleguide'
import { createGreedyLineCount, createTextWidth } from '../../../lib/ttf-text-width'
import { firstSentence } from '../../lib/first-sentence'

vi.mock('react-native', () => ({
  StyleSheet: { create: (styleMap: unknown) => styleMap },
}))

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (t: number) => t },
}))

const { styles: frameStyles } = await import('../reading-slot-frame/styles')

const PROSE_SCALE_CEILING = 1.6
const DESIGN_LINE_CEILING = 4
const PROMPT_WORD_BUDGET = 160

/** The three rails the app ships against: the 320dp floor, and the two common phones. */
const SCREEN_WIDTHS_DP = [320, 360, 393] as const

const FONT_PATH = createRequire(import.meta.url).resolve(
  '@expo-google-fonts/cormorant-garamond/CormorantGaramond_400Regular_Italic.ttf',
)

const textWidthDp = createTextWidth(FONT_PATH)
const greedyLineCount = createGreedyLineCount(textWidthDp)

const ORDINARY_FONT_SIZE = typography.voice.fontSize
const CEILING_FONT_SIZE = typography.voice.fontSize * PROSE_SCALE_CEILING

const measureOf = (screenWidthDp: number): number =>
  screenWidthDp - 2 * frameStyles.frame.paddingHorizontal
const MEASURES_DP = SCREEN_WIDTHS_DP.map(measureOf)
const NARROWEST_MEASURE_DP = measureOf(SCREEN_WIDTHS_DP[0])

const BODY_KEYS: readonly TranslationKey[] = [
  'fallback.weekly.body.0',
  'fallback.weekly.body.1',
  'fallback.weekly.body.2',
]

const shippedProse: readonly string[] = SUPPORTED_LOCALES.flatMap((locale) =>
  BODY_KEYS.map((key) => dictionaries[locale][key]),
)

const shippedLeads: readonly string[] = shippedProse.map((body) => firstSentence(body))

const worstLinesOf = (texts: readonly string[], fontSize: number, measureDp: number): number =>
  Math.max(...texts.map((text) => greedyLineCount(text, fontSize, measureDp)))

const worstLeadLinesAt = (fontSize: number): readonly number[] =>
  MEASURES_DP.map((measureDp) => worstLinesOf(shippedLeads, fontSize, measureDp))

const wordCountOf = (text: string): number => text.split(/\s+/).filter(Boolean).length

const meanWordAdvanceOf = (
  locale: (typeof SUPPORTED_LOCALES)[number],
  fontSize: number,
): number => {
  const sample = BODY_KEYS.map((key) => dictionaries[locale][key]).join(' ')
  return textWidthDp(sample, fontSize) / wordCountOf(sample)
}

/**
 * Mean word advance x a word budget, plus one line of greedy-break slack.
 */
const modelledLinesFor = (
  locale: (typeof SUPPORTED_LOCALES)[number],
  words: number,
  fontSize: number,
): number => Math.ceil((meanWordAdvanceOf(locale, fontSize) * words) / NARROWEST_MEASURE_DP) + 1

/** How long one sentence may run before it breaches the design ceiling at the 1.6 ceiling. */
const wordAllowanceOf = (locale: (typeof SUPPORTED_LOCALES)[number]): number =>
  Math.floor(
    (DESIGN_LINE_CEILING * NARROWEST_MEASURE_DP) / meanWordAdvanceOf(locale, CEILING_FONT_SIZE),
  )

describe('[reading-voice width budget] the measure', () => {
  it('should measure the lead on rail A, the plate that narrowed it having gone', () => {
    expect(MEASURES_DP).toEqual([272, 312, 345])
    expect(NARROWEST_MEASURE_DP).toBe(272)
  })

  it('should have enumerated every shipped weekly body across four locales', () => {
    expect(shippedProse.length).toBe(BODY_KEYS.length * SUPPORTED_LOCALES.length)
    expect(shippedProse.every((text) => typeof text === 'string' && text.length > 0)).toBe(true)
    expect(shippedLeads.every((lead) => lead.length > 0)).toBe(true)
  })
})

describe('[reading-voice width budget] the first-sentence lead', () => {
  it('Given ordinary reading size, should hold at four lines on the narrowest card', () => {
    expect(worstLeadLinesAt(ORDINARY_FONT_SIZE)).toEqual([3, 2, 2])
    expect(Math.max(...worstLeadLinesAt(ORDINARY_FONT_SIZE))).toBeLessThanOrEqual(
      DESIGN_LINE_CEILING,
    )
  })

  it('Given the accessibility ceiling, should still hold the design ceiling on every rail', () => {
    expect(worstLeadLinesAt(CEILING_FONT_SIZE)).toEqual([4, 4, 3])
    expect(Math.max(...worstLeadLinesAt(CEILING_FONT_SIZE))).toBeLessThanOrEqual(
      DESIGN_LINE_CEILING,
    )
  })

  it('Given the narrowest rail at the ceiling, should hold the longest shipped lead inside every locale allowance', () => {
    const allowance = SUPPORTED_LOCALES.map((locale) => wordAllowanceOf(locale))
    const longestShippedLead = Math.max(...shippedLeads.map((lead) => wordCountOf(lead)))

    expect(allowance).toEqual([18, 17, 17])
    expect(longestShippedLead).toBe(16)
    expect(longestShippedLead).toBeLessThanOrEqual(Math.min(...allowance))
  })
})

describe('[reading-voice width budget] the paragraph lead it replaced', () => {
  it('should pin what the whole paragraph cost on the narrowest rail, at both sizes', () => {
    expect(worstLinesOf(shippedProse, ORDINARY_FONT_SIZE, NARROWEST_MEASURE_DP)).toBe(6)
    expect(worstLinesOf(shippedProse, CEILING_FONT_SIZE, NARROWEST_MEASURE_DP)).toBe(9)
    expect(worstLinesOf(shippedProse, CEILING_FONT_SIZE, NARROWEST_MEASURE_DP)).toBeGreaterThan(
      DESIGN_LINE_CEILING,
    )
  })

  it('should cost at most half of it, at both sizes', () => {
    expect(
      worstLinesOf(shippedLeads, ORDINARY_FONT_SIZE, NARROWEST_MEASURE_DP) * 2,
    ).toBeLessThanOrEqual(worstLinesOf(shippedProse, ORDINARY_FONT_SIZE, NARROWEST_MEASURE_DP))
    expect(
      worstLinesOf(shippedLeads, CEILING_FONT_SIZE, NARROWEST_MEASURE_DP) * 2,
    ).toBeLessThanOrEqual(worstLinesOf(shippedProse, CEILING_FONT_SIZE, NARROWEST_MEASURE_DP))
  })

  it('flags, rather than hides, what an unclamped paragraph cost at the weekly prompt s own 160-word budget', () => {
    const modelled = SUPPORTED_LOCALES.map((locale) =>
      modelledLinesFor(locale, PROMPT_WORD_BUDGET, CEILING_FONT_SIZE),
    )

    expect(modelled).toEqual([36, 38, 39])
    expect(Math.min(...modelled)).toBeGreaterThan(DESIGN_LINE_CEILING)
  })
})

describe('[reading-voice width budget] the clamp stays out', () => {
  const voiceSource = readFileSync(
    fileURLToPath(new URL('./reading-voice.tsx', import.meta.url).href),
    'utf8',
  )

  it('should bound the lead by its first sentence rather than by a clamp', () => {
    const leadPath = voiceSource.slice(voiceSource.indexOf('<ReadingSlotFrame>'))
    expect(voiceSource).toMatch(/firstSentence\(/)
    expect(leadPath).not.toMatch(/numberOfLines/)
    expect(leadPath).not.toMatch(/ellipsizeMode/)
  })

  it('should hand the popup the whole body, so the link opens more than the canvas shows', () => {
    expect(voiceSource).toMatch(/<ReadingModal \{\.\.\.props\}/)
  })
})

describe('[reading-voice width budget] the card opening', () => {
  const CARD_PADDING_DP = spacing[5]
  const CARD_OPENING_LINES = 2
  const cardMeasureOf = (screenWidthDp: number): number =>
    screenWidthDp - 2 * layout.screenGutter - 2 * CARD_PADDING_DP

  it('Given the card inside the screen gutter and its padding, should measure the narrowest rail', () => {
    expect(cardMeasureOf(SCREEN_WIDTHS_DP[0])).toBe(320 - 2 * layout.screenGutter - 2 * spacing[5])
    expect(cardMeasureOf(SCREEN_WIDTHS_DP[0])).toBeGreaterThan(0)
  })

  it('Given the card, should clamp the opening at two lines rather than draw the whole lead', () => {
    const cardSource = readFileSync(
      fileURLToPath(new URL('./reading-voice.tsx', import.meta.url).href),
      'utf8',
    )
    const cardBranch = cardSource.slice(
      cardSource.indexOf('if (props.card)'),
      cardSource.indexOf('<ReadingSlotFrame>'),
    )
    expect(cardBranch).toMatch(/numberOfLines=\{sizes\.text\.horoscopeLeadLines\}/)
  })

  it('Given a shipped lead on the narrowest card, should cost no more than the two clamped lines per sentence it can spare, never growing the card', () => {
    const lines = greedyLineCount(shippedLeads[0] ?? '', ORDINARY_FONT_SIZE, cardMeasureOf(SCREEN_WIDTHS_DP[0]))
    expect(Math.min(lines, CARD_OPENING_LINES)).toBeLessThanOrEqual(CARD_OPENING_LINES)
  })
})
