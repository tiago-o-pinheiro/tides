import { createRequire } from 'node:module'
import { describe, expect, it, vi } from 'vitest'
import { dictionaries, SUPPORTED_LOCALES, type TranslationKey } from '@tides/translations'
import { layout, sizes, spacing, typography } from '@tides/styleguide'
import { createTextWidth } from '../../lib/ttf-text-width'

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (t: number) => t },
}))

const NARROWEST_PHONE_DP = 320
const TYPICAL_PHONE_DP = 390
const CARD_PADDING = layout.group.pad
const RAISED_PLATE_PADDING = layout.group.padRaised
const BUTTON_HORIZONTAL_PADDING = spacing[4]

const requireFont = createRequire(import.meta.url)
const buttonWidth = createTextWidth(requireFont.resolve('@expo-google-fonts/dm-sans/DMSans_500Medium.ttf'))

type Action = { key: TranslationKey; glyph: boolean; plate: number }

const ACTIONS: readonly Action[] = [
  { key: 'day.edit', glyph: true, plate: CARD_PADDING },
  { key: 'day.add-words', glyph: true, plate: CARD_PADDING },
  { key: 'echoes.letter.read', glyph: false, plate: CARD_PADDING },
  { key: 'echoes.open.take', glyph: true, plate: CARD_PADDING },
  { key: 'echoes.open.drop', glyph: false, plate: CARD_PADDING },
  { key: 'echoes.noticed.switch-on', glyph: false, plate: RAISED_PLATE_PADDING },
  { key: 'awareness.action.confirm', glyph: false, plate: RAISED_PLATE_PADDING },
  { key: 'awareness.action.reject', glyph: false, plate: RAISED_PLATE_PADDING },
]

const availableLabelDp = ({ glyph, plate }: Action, phoneDp: number): number =>
  phoneDp
  - 2 * layout.screenGutter
  - 2 * plate
  - 2 * BUTTON_HORIZONTAL_PADDING
  - (glyph ? sizes.button.compactGlyph + sizes.button.rowGap : 0)

const CASES = ACTIONS.flatMap((action) => SUPPORTED_LOCALES.map((locale) => ({ ...action, locale })))

describe('[clarity action labels width budget]', () => {
  it.each(CASES)(
    'Given $key in $locale at ordinary type on the narrowest supported phone, should fit one line inside its button',
    (action) => {
      const label = dictionaries[action.locale][action.key]

      expect(buttonWidth(label, typography.action.fontSize)).toBeLessThanOrEqual(availableLabelDp(action, NARROWEST_PHONE_DP))
    },
  )

  it.each(CASES)(
    'Given $key in $locale at the 130% label ceiling on a typical phone, should fit one line inside its button',
    (action) => {
      const label = dictionaries[action.locale][action.key]
      const ceilingSize = typography.action.fontSize * sizes.button.labelFontScaleCeiling

      expect(buttonWidth(label, ceilingSize)).toBeLessThanOrEqual(availableLabelDp(action, TYPICAL_PHONE_DP))
    },
  )
})
