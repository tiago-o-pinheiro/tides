import { createRequire } from 'node:module'
import { describe, expect, it, vi } from 'vitest'
import { sizes, spacing } from '@tides/styleguide'
import { dictionaries, SUPPORTED_LOCALES } from '@tides/translations'
import { createGreedyLineCount, createTextWidth } from '../../lib/ttf-text-width'

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (t: number) => t },
}))

const require_ = createRequire(import.meta.url)

const pillLabelWidthDp = createTextWidth(
  require_.resolve('@expo-google-fonts/dm-sans/DMSans_500Medium.ttf'),
)
const meterLineWidthDp = createTextWidth(
  require_.resolve('@expo-google-fonts/cormorant-garamond/CormorantGaramond_300Light_Italic.ttf'),
)
const meterLineCount = createGreedyLineCount(meterLineWidthDp)

const NARROWEST_SUPPORTED_SCREEN_DP = 320
const PILL_LABEL_FONT_SIZE = 14
const METER_LINE_FONT_SIZE = 14
const PILL_SHARE_OF_ROW_CEILING = 0.6
const METER_LINE_MAX_LINES = 1

const ROW_DP = NARROWEST_SUPPORTED_SCREEN_DP - 2 * spacing[6]

const pillWidthDp = (label: string): number =>
  spacing[4] +
  sizes.glyph.action +
  spacing[2] +
  pillLabelWidthDp(label, PILL_LABEL_FONT_SIZE) +
  spacing[5]

const meterSlotDp = (label: string): number => ROW_DP - spacing[4] - pillWidthDp(label)

const RETIRED_LONGEST_LABEL = 'compartilhar esta semana'

describe('[share row] rendered width — the pill and the meter slot share one row (revision 2026-08-10 §3)', () => {
  for (const locale of SUPPORTED_LOCALES) {
    const label = dictionaries[locale]['notice.horoscope.share']

    it(`Given the ${locale} pill label "${label}", should claim no more than ${PILL_SHARE_OF_ROW_CEILING * 100}% of a ${ROW_DP}dp row`, () => {
      expect(pillWidthDp(label)).toBeLessThanOrEqual(PILL_SHARE_OF_ROW_CEILING * ROW_DP)
    })

    for (const key of [
      'notice.horoscope.share.preparing',
      'notice.horoscope.share.failed',
    ] as const) {
      const slotText = dictionaries[locale][key]

      it(`Given the ${locale} "${key}" line, should settle on one line in the ${Math.round(meterSlotDp(label))}dp slot the pill leaves beside it`, () => {
        expect(meterLineCount(slotText, METER_LINE_FONT_SIZE, meterSlotDp(label))).toBe(
          METER_LINE_MAX_LINES,
        )
      })
    }
  }

  it(`Given the retired label "${RETIRED_LONGEST_LABEL}", should fail the same budget — the ceiling is one a real string has crossed, not a number nobody has seen fail`, () => {
    expect(pillWidthDp(RETIRED_LONGEST_LABEL)).toBeGreaterThan(
      PILL_SHARE_OF_ROW_CEILING * ROW_DP,
    )
  })
})
