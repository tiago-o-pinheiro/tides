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
  skyWidgetSmallChrome,
  skyWidgetSmallWhisperHeight,
  skyWidgetSmallWhisperWidth,
} from './sky-widget-small'

describe('[skyWidgetSmallChrome]', () => {
  it('Given the 2x2 column, should measure across the 10dp gutter rather than the 16dp padding — the one inner exception', () => {
    expect(skyWidgetSmallChrome.horizontal).toBe(2 * widget.sky.compactGutter)
    expect(widget.sky.compactGutter).toBeLessThan(widget.sky.padding)
  })

  it('Given the 2x2 column, should charge the vertical axis for both insets, the glyph and the gap under it', () => {
    expect(skyWidgetSmallChrome.vertical).toBe(
      2 * widget.sky.padding + widget.sky.glyphSize.small + widget.sky.columnGap,
    )
  })

  it('Given a reported cell, should hand the fitter what is left on each axis', () => {
    expect(skyWidgetSmallWhisperWidth(150)).toBe(150 - skyWidgetSmallChrome.horizontal)
    expect(skyWidgetSmallWhisperHeight(150)).toBe(150 - skyWidgetSmallChrome.vertical)
  })
})
