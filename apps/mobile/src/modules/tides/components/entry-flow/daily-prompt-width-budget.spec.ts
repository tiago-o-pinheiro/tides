/**
 * A failing case is a copy ruling, not a lowered ceiling and not a silent truncation:
 * the locale's prompt is re-authored until it fits. See specs/design.md §2.3.
 */
import { createRequire } from 'node:module'
import { describe, expect, it, vi } from 'vitest'
import { layout, sizes, typography } from '@tides/styleguide'
import { JOURNAL_PROMPTS, SUPPORTED_LOCALES, translate, type TranslationKey } from '@tides/translations'
import { createGreedyLineCount, createTextWidth } from '../../lib/ttf-text-width'

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (t: number) => t },
}))

const MIN_SUPPORTED_WIDTH_DP = 320
const MAX_PROMPT_LINES = 4

const AVAILABLE_DP = MIN_SUPPORTED_WIDTH_DP - 2 * layout.screenGutter
const CEILING = sizes.field.fontScaleCeiling.input
const CEILING_FONT_SIZE = typography.reading.fontSize * CEILING

const FONT_PATH = createRequire(import.meta.url).resolve(
  '@expo-google-fonts/cormorant-garamond/CormorantGaramond_400Regular.ttf',
)

const greedyLineCount = createGreedyLineCount(createTextWidth(FONT_PATH))

const PLACEHOLDER_KEYS: readonly TranslationKey[] = [
  ...JOURNAL_PROMPTS.map((prompt) => prompt.key),
  'entry.note.placeholder',
  'entry.compose.placeholder.first',
]

describe('[daily prompt width budget]', () => {
  it('Given the narrowest supported device at the font-scale ceiling, should wrap every page placeholder to four lines or fewer', () => {
    const overflowing = SUPPORTED_LOCALES.flatMap((locale) =>
      PLACEHOLDER_KEYS.map((key) => ({ locale, key, text: translate({ id: key }, locale) }))
        .map((entry) => ({
          ...entry,
          lines: greedyLineCount(entry.text, CEILING_FONT_SIZE, AVAILABLE_DP),
        }))
        .filter(({ lines }) => lines > MAX_PROMPT_LINES)
        .map(
          ({ text, lines }) =>
            `${locale}/${text} :: ${lines} lines at ${CEILING_FONT_SIZE.toFixed(1)}pt in ${AVAILABLE_DP}dp`,
        ),
    )

    expect(overflowing).toEqual([])
  })

})
