import { createRequire } from 'node:module'
import { describe, expect, it, vi } from 'vitest'

vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (t: number) => t } }))

import { layout, sizes, spacing, typography } from '@tides/styleguide'
import { SUPPORTED_LOCALES, translate, type TranslationKey } from '@tides/translations'
import { createGreedyLineCount, createTextWidth } from '../../../lib/ttf-text-width'

const WINDOW_WIDTHS_DP = [360, 393, 412] as const
const FONT_SCALES = [1, sizes.button.labelFontScaleCeiling] as const
const MAX_EVIDENCE_LINES = 2
const LONGEST_MONTH = { en: 'September', es: 'septiembre', 'pt-br': 'setembro' } as const
const YEAR = '2026'
const popupColumnDp = (windowWidth: number) =>
  Math.min(windowWidth - 2 * layout.screenGutter, sizes.text.contentMeasure) -
  sizes.glyph.moonInline -
  spacing[2]
const youColumnDp = (windowWidth: number) =>
  windowWidth - 2 * layout.screenGutter - 2 * spacing[5]

const COLUMNS = [
  { name: 'popup', widthOf: popupColumnDp },
  { name: 'Tú', widthOf: youColumnDp },
] as const

const evidenceLineCount = createGreedyLineCount(
  createTextWidth(
    createRequire(import.meta.url).resolve('@expo-google-fonts/dm-sans/DMSans_400Regular.ttf'),
  ),
)

const EVIDENCE_KEYS: readonly TranslationKey[] = [
  'awareness.evidence.since',
  'awareness.evidence.since.year',
]

describe('[impression evidence] width budget', () => {
  describe.each(SUPPORTED_LOCALES)('%s', (locale) => {
    describe.each(COLUMNS)('$name column', ({ widthOf }) => {
      it.each(EVIDENCE_KEYS.flatMap((id) => WINDOW_WIDTHS_DP.flatMap((width) => FONT_SCALES.map((scale) => ({ id, width, scale })))))(
        'Given $id at $width dp and font scale $scale, should hold at most two lines',
        ({ id, width, scale }) => {
          const line = translate({ id, replace: { month: LONGEST_MONTH[locale], year: YEAR } }, locale)

          expect(
            evidenceLineCount(line, typography.label.fontSize * scale, widthOf(width)),
          ).toBeLessThanOrEqual(MAX_EVIDENCE_LINES)
        },
      )
    })
  })
})
