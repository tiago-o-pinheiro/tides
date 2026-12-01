import { createRequire } from 'node:module'
import { describe, expect, it, vi } from 'vitest'

vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (t: number) => t } }))

import { sizes, typography } from '@tides/styleguide'
import { SUPPORTED_LOCALES, translate, type TranslationKey } from '@tides/translations'
import { createTextWidth } from '../../../../../modules/tides/lib/ttf-text-width'

const HINT_KEYS: readonly TranslationKey[] = ['today.dial.hint-idle-first', 'today.dial.hint-chosen']
const SUPPORTED_WIDTHS_DP = [320, 360]
const SYSTEM_FONT_SCALE = 2

const textWidthDp = createTextWidth(
  createRequire(import.meta.url).resolve('@expo-google-fonts/dm-sans/DMSans_500Medium.ttf'),
)

const cappedFontSize =
  typography.eyebrow.fontSize * Math.min(SYSTEM_FONT_SCALE, sizes.fontScaleCeiling.fixed)

describe('[today dial hint] width budget at 200% system font scale', () => {
  describe.each(SUPPORTED_LOCALES)('%s', (locale) => {
    it.each(SUPPORTED_WIDTHS_DP)(
      'Given the first-run and chosen hints on a %sdp screen, should stay on one line, as DIAL_CHROME budgets',
      (screenWidth) => {
        const overflowing = HINT_KEYS.map((key) => ({ key, text: translate({ id: key }, locale) }))
          .map((entry) => ({ ...entry, width: textWidthDp(entry.text, cappedFontSize) }))
          .filter(({ width }) => width > screenWidth)
          .map(({ key, text, width }) => `${key} :: "${text}" :: ${width.toFixed(1)}dp`)

        expect(overflowing).toEqual([])
      },
    )
  })
})
