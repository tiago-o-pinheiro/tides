import { describe, expect, it, vi } from 'vitest'

vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (t: number) => t } }))

vi.mock('react-native-android-widget', () => ({
  FlexWidget: 'FlexWidget',
  SvgWidget: 'SvgWidget',
  TextWidget: 'TextWidget',
}))

vi.mock('react-native-svg', () => ({
  default: () => null,
  Circle: () => null,
  Defs: () => null,
  Mask: () => null,
  Path: () => null,
  RadialGradient: () => null,
  Rect: () => null,
  Stop: () => null,
}))

import { widget } from '@tides/styleguide'
import {
  skyWidgetRowChrome,
  skyWidgetRowWhisperHeight,
  skyWidgetRowWhisperWidth,
} from './sky-widget-row'

describe('[skyWidgetRowChrome]', () => {
  it('Given the 4x2 target, should account for both insets, the glyph and the gap — nothing else may eat the measure', () => {
    expect(skyWidgetRowChrome('medium').horizontal).toBe(
      2 * widget.sky.padding + widget.sky.glyphSize.medium + widget.sky.rowGap,
    )
  })

  it('Given the 4x3 target, should shrink the measure by exactly the extra glyph diameter', () => {
    expect(
      skyWidgetRowChrome('large').horizontal - skyWidgetRowChrome('medium').horizontal,
    ).toBe(widget.sky.glyphSize.large - widget.sky.glyphSize.medium)
  })

  it('Given the glyph sits beside the whisper rather than above it, should charge the vertical axis for the insets alone', () => {
    for (const variant of ['medium', 'large'] as const) {
      expect(skyWidgetRowChrome(variant).vertical).toBe(2 * widget.sky.padding)
    }
  })

  it('Given the moon’s halo fills the gutter it sits in, should keep the row gap at least as wide as that inset — the disc’s limb sits on the padding line and its halo reaches one inset past it, so a gap narrower than the inset runs the halo under the first character of the whisper', () => {
    expect(widget.sky.rowGap).toBeGreaterThanOrEqual(widget.sky.padding)
  })

  it('Given a reported cell, should hand the fitter what is left on each axis', () => {
    expect(skyWidgetRowWhisperWidth(330, 'medium')).toBe(
      330 - skyWidgetRowChrome('medium').horizontal,
    )
    expect(skyWidgetRowWhisperHeight(110, 'medium')).toBe(
      110 - skyWidgetRowChrome('medium').vertical,
    )
  })
})
