import { describe, expect, it, vi } from 'vitest'
import { layout, sizes, spacing } from '@tides/styleguide'

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (t: number) => t },
}))

const REFERENCE_DEVICE_WIDTH_DP = 360
const MIN_TEXT_MEASURE_DP = 216
const FONT_SCALES = [1, 1.3, 1.6, 2] as const

const controlScaleFor = (fontScale: number): number => {
  const { slope, cap } = sizes.control.scale
  return Math.min(1 + (fontScale - 1) * slope, cap)
}

/**
 * The widest control column a settings row ever renders: a large toggle
 * (the master row, un-indented) plus its chevron, per settings-row.tsx and
 * switch.tsx's own Math.round(size * ctl) formula.
 */
const controlColumnWidthDp = (ctl: number): number =>
  Math.round(sizes.control.toggle.width * ctl) +
  spacing[3] +
  Math.round(sizes.settings.chevron * ctl)

describe('[settings-row-fit] the control column at every font scale', () => {
  it.each(FONT_SCALES)(
    'Given fontScale %s, should keep the toggle+chevron control column at or under the configured ceiling',
    (fontScale) => {
      const ctl = controlScaleFor(fontScale)
      const width = controlColumnWidthDp(ctl)
      expect(width).toBeLessThanOrEqual(sizes.settings.controlColumnMaxWidth)
    },
  )

  it.each(FONT_SCALES)(
    'Given fontScale %s on a 360dp device, should leave at least 216pt of text measure beside the control column',
    (fontScale) => {
      const ctl = controlScaleFor(fontScale)
      const controlWidth = controlColumnWidthDp(ctl)
      const textMeasure =
        REFERENCE_DEVICE_WIDTH_DP - 2 * layout.screenGutter - controlWidth
      expect(textMeasure).toBeGreaterThanOrEqual(MIN_TEXT_MEASURE_DP)
    },
  )

  it('Given the font-scale ceiling (2, clamped to the 1.35 cap), should clear the documented 216pt floor with room to spare', () => {
    const ctl = controlScaleFor(2)
    expect(ctl).toBe(sizes.control.scale.cap)
    const controlWidth = controlColumnWidthDp(ctl)
    const textMeasure =
      REFERENCE_DEVICE_WIDTH_DP - 2 * layout.screenGutter - controlWidth
    expect(textMeasure).toBeGreaterThanOrEqual(MIN_TEXT_MEASURE_DP)
    expect(textMeasure).toBe(222)
  })
})
