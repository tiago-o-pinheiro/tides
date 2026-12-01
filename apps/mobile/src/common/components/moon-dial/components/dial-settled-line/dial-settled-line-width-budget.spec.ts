import { createRequire } from 'node:module'
import { describe, expect, it, vi } from 'vitest'

vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (t: number) => t } }))

import { sizes, typography } from '@tides/styleguide'
import { SUPPORTED_LOCALES, translate } from '@tides/translations'
import { APP_NAME } from '../../../../../core/constants/app.constants'
import { createGreedyLineCount, createTextWidth } from '../../../../../modules/tides/lib/ttf-text-width'

const SETTLED_LINE_SCALE_CEILING = 1.4
const SETTLED_LINE_MAX_LINES = 3

const resolveFont = createRequire(import.meta.url).resolve

const lineCount = createGreedyLineCount(
  createTextWidth(
    resolveFont('@expo-google-fonts/cormorant-garamond/CormorantGaramond_400Regular_Italic.ttf'),
  ),
)

describe('[read-only Today line] width budget', () => {
  describe.each(SUPPORTED_LOCALES)('%s', (locale) => {
    it.each([1, SETTLED_LINE_SCALE_CEILING])(
      'Given the line at font scale %s, should stay within three lines of the settled measure',
      (fontScale) => {
        const text = translate({ id: 'legal.notice.readonly.today', replace: { appName: APP_NAME } }, locale)

        expect(
          lineCount(text, typography.voice.fontSize * fontScale, sizes.text.settledLineMeasure),
        ).toBeLessThanOrEqual(SETTLED_LINE_MAX_LINES)
      },
    )
  })
})
