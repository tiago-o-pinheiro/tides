import { createRequire } from 'node:module'
import { describe, expect, it, vi } from 'vitest'

vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (t: number) => t } }))

import { layout, typography } from '@tides/styleguide'
import { SUPPORTED_LOCALES, translate } from '@tides/translations'
import { createTextWidth } from '../../lib/ttf-text-width'

const WINDOW_WIDTH_DP = 360
const TITLE_COLUMN_DP = WINDOW_WIDTH_DP - 2 * layout.screenGutter
const APP_NAME = 'Tides'

const titleWidthDp = createTextWidth(
  createRequire(import.meta.url).resolve(
    '@expo-google-fonts/cormorant-garamond/CormorantGaramond_500Medium.ttf',
  ),
)

const titleWidthAt = (text: string, fontScale: number): number =>
  titleWidthDp(text, typography.title3.fontSize * fontScale)

describe('[You section titles] width budget at 360dp', () => {
  describe.each(SUPPORTED_LOCALES)('%s', (locale) => {
    it.each([
      ['you.words.title', 1],
      ['you.section.essays.title', 1],
      ['awareness.review.title', 1],
      ['tu.natal.eyebrow', 1],
    ] as const)('Given %s at font scale %s, should hold one line', (id, fontScale) => {
      const text = translate({ id, replace: { appName: APP_NAME } }, locale)

      expect(titleWidthAt(text, fontScale)).toBeLessThanOrEqual(TITLE_COLUMN_DP)
    })
  })
})
