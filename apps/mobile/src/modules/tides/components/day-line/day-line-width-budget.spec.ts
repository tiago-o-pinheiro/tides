import { createRequire } from 'node:module'
import { describe, expect, it, vi } from 'vitest'
import {
  layout,
  SKY_NOTE_FONT_SCALE_CEILING,
  SKY_NOTE_LINES,
  SKY_NOTE_MEASURE_FLOOR,
  typography,
  sizes,
  spacing,
} from '@tides/styleguide'
import { dictionaries, SUPPORTED_LOCALES, translate } from '@tides/translations'
import { createGreedyLineCount, createTextWidth } from '../../lib/ttf-text-width'

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (t: number) => t },
}))

const MIN_SUPPORTED_WIDTH_DP = 320

const FONT_PATH = createRequire(import.meta.url).resolve(
  '@expo-google-fonts/cormorant-garamond/CormorantGaramond_400Regular_Italic.ttf',
)

const textWidthDp = createTextWidth(FONT_PATH)

const greedyLineCount = createGreedyLineCount(textWidthDp)

type Profile = { name: string; availableDp: number; fontSize: number }

const PROFILES: readonly Profile[] = [
  {
    name: 'standard type at the narrowest standard measure',
    availableDp: SKY_NOTE_MEASURE_FLOOR,
    fontSize: typography.voiceSmall.fontSize,
  },
  {
    name: 'compact type on the narrowest device at the type ceiling',
    availableDp: MIN_SUPPORTED_WIDTH_DP - 2 * layout.screenGutter,
    fontSize: typography.skyNoteCompact.fontSize * SKY_NOTE_FONT_SCALE_CEILING,
  },
]

const FIXED_LINES = ['today.first-run.unsaved', 'today.first-run.unsaved.no-word', 'today.line.first-day'] as const

describe('[day-line width budget]', () => {
  it('Given the lines Tides writes itself, should fit within the clamp in every locale without an ellipsis', () => {
    const overflowing = PROFILES.flatMap((profile) =>
      SUPPORTED_LOCALES.flatMap((locale) =>
        FIXED_LINES.map((id) => ({ profile, locale, text: dictionaries[locale][id] }))
          .map((line) => ({
            ...line,
            lines: greedyLineCount(line.text, line.profile.fontSize, line.profile.availableDp),
          }))
          .filter(({ lines }) => lines > SKY_NOTE_LINES)
          .map(({ locale, text, lines }) => `${profile.name} :: ${locale} :: "${text}" :: ${lines}`),
      ),
    )

    expect(overflowing).toEqual([])
  })

  it('Given yesterday\'s quote, should leave at least half the clamp for the person\'s own words', () => {
    const crowded = PROFILES.flatMap((profile) =>
      SUPPORTED_LOCALES.map((locale) => ({
        locale,
        frame: translate({ id: 'today.line.yesterday', replace: { quote: '' } }, locale),
      }))
        .filter(
          ({ frame }) =>
            textWidthDp(frame, profile.fontSize) >
            (SKY_NOTE_LINES * profile.availableDp) / 2,
        )
        .map(({ locale, frame }) => `${profile.name} :: ${locale} :: "${frame}"`),
    )

    expect(crowded).toEqual([])
  })

  it('at 200 % leaves room for the open frame and the person’s words beside the full drop target in every locale', () => {
    const fontSize = typography.skyNoteCompact.fontSize * SKY_NOTE_FONT_SCALE_CEILING
    for (const locale of SUPPORTED_LOCALES) {
      const label = translate({ id: 'today.line.open.drop' }, locale)
      const targetWidth = Math.max(sizes.touchTarget.min, textWidthDp(label, typography.action.fontSize * sizes.fontScaleCeiling.chrome))
      const measure = MIN_SUPPORTED_WIDTH_DP - 2 * layout.screenGutter - spacing[2] - targetWidth
      const frame = translate({ id: 'today.line.open', replace: { thread: '' } }, locale)
      expect(targetWidth).toBeGreaterThanOrEqual(sizes.touchTarget.min)
      expect(textWidthDp(frame, fontSize)).toBeLessThanOrEqual(SKY_NOTE_LINES * measure / 2)
      expect(greedyLineCount(frame, fontSize, measure)).toBeLessThanOrEqual(SKY_NOTE_LINES)
      const sample = translate({ id: 'today.line.open', replace: { thread: 'las actas' } }, locale)
      expect(greedyLineCount(sample, fontSize, measure)).toBeLessThanOrEqual(SKY_NOTE_LINES)
    }
  })
})
