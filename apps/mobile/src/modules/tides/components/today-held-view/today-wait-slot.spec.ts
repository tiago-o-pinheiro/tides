import { describe, expect, it, vi } from 'vitest'

vi.mock('react-native-reanimated', () => ({
  Easing: new Proxy({}, { get: () => () => ({}) }),
}))

import { renderedLineHeightScale, spacing, typography, type LineHeightPlatform } from '@tides/styleguide'
import { dictionaries } from '@tides/translations'
import { arrivalSlotHeight } from '../../../../common/components/arrival-block/lib/arrival-slot-height'

const WAIT_LINE_FONT_SCALE_CEILING = 1.4
const WORST_GLYPH_WIDTH_EM = 0.45
const NARROWEST_VIEWPORT_DP = 320
const FONT_SCALE_200_PERCENT = 2

const WAIT_KEYS = [
  'today.insight.waiting',
  'today.insight.waiting.slow',
  'today.insight.waiting.long',
  'today.insight.waiting.rest',
] as const

const linesNeeded = (text: string, viewportDp: number): number => {
  const glyphDp = typography.voiceSmall.fontSize * WAIT_LINE_FONT_SCALE_CEILING * WORST_GLYPH_WIDTH_EM
  const lineDp = viewportDp - spacing[6] * 2
  return Math.ceil((text.length * glyphDp) / lineDp)
}

const heightOf = (lines: number, platform: LineHeightPlatform): number =>
  lines *
  typography.voiceSmall.lineHeight *
  renderedLineHeightScale(platform, FONT_SCALE_200_PERCENT, WAIT_LINE_FONT_SCALE_CEILING)

describe('[Today wait slot] the four wait lines at 200% font scale', () => {
  it.each(Object.entries(dictionaries).flatMap(([name, strings]) => WAIT_KEYS.map((key) => [name, key, strings[key]] as const)))(
    'Given %s %s, should fit the slot the arrival shares, on both platforms, without a scroll',
    (_, __, text) => {
      for (const platform of ['ios', 'android'] as const) {
        const slot = arrivalSlotHeight(FONT_SCALE_200_PERCENT, platform)
        expect(heightOf(linesNeeded(text, NARROWEST_VIEWPORT_DP), platform)).toBeLessThanOrEqual(slot)
      }
    },
  )
})
