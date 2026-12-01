import { createRequire } from 'node:module'
import { describe, expect, it, vi } from 'vitest'

vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (t: number) => t } }))

import { layout, sizes, spacing, typography } from '@tides/styleguide'
import { SUPPORTED_LOCALES, translate } from '@tides/translations'
import { createGreedyLineCount, createTextWidth } from '../../../lib/ttf-text-width'

const WINDOW_WIDTH_DP = 390
const MAX_PROMPT_LINES = 2

const CONTROL_COLUMN_DP =
  sizes.control.toggle.width + spacing[3] + sizes.settings.chevron

const TEXT_MEASURE_DP = WINDOW_WIDTH_DP - 2 * layout.screenGutter - spacing[4] - CONTROL_COLUMN_DP

const lineCount = createGreedyLineCount(
  createTextWidth(
    createRequire(import.meta.url).resolve('@expo-google-fonts/dm-sans/DMSans_400Regular.ttf'),
  ),
)

describe('[apple-health-row] width budget at 390dp, 100%', () => {
  it.each(SUPPORTED_LOCALES)(
    'Given the %s prompt, should take at most two lines beside the control column',
    (locale) => {
      const prompt = translate({ id: 'you.data.health.prompt' }, locale)

      expect(
        lineCount(prompt, typography.label.fontSize, TEXT_MEASURE_DP),
      ).toBeLessThanOrEqual(MAX_PROMPT_LINES)
    },
  )
})
