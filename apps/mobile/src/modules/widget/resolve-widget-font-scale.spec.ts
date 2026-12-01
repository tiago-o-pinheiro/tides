import { describe, expect, it, vi } from 'vitest'

vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (t: number) => t } }))

import { widget } from '@tides/styleguide'
import { clampWidgetFontScale } from './resolve-widget-font-scale'

describe('[clampWidgetFontScale]', () => {
  it('Given a scale at or under the ceiling, should pass it through untouched', () => {
    expect(clampWidgetFontScale(1)).toBe(1)
    expect(clampWidgetFontScale(widget.fontScaleCeiling)).toBe(widget.fontScaleCeiling)
  })

  it('Given a scale past the ceiling, should clamp rather than let the whisper grow without bound', () => {
    expect(clampWidgetFontScale(1.6)).toBe(widget.fontScaleCeiling)
    expect(clampWidgetFontScale(2)).toBe(widget.fontScaleCeiling)
  })

  it('Given a scale under 1 (the OS allows it), should honour it rather than force the whisper back up', () => {
    expect(clampWidgetFontScale(0.85)).toBe(0.85)
  })
})
