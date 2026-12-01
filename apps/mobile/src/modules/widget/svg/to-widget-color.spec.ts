import { describe, expect, it } from 'vitest'
import { toWidgetColor } from './to-widget-color'

describe('[toWidgetColor]', () => {
  it('Given a hex colour, should format it as a spaced rgba() string at full opacity', () => {
    expect(toWidgetColor('#ece8df')).toBe('rgba(236, 232, 223, 1)')
  })

  it('Given an rgba() token with its own alpha, should preserve that alpha when no override is given', () => {
    expect(toWidgetColor('rgba(236,232,223,0.68)')).toBe('rgba(236, 232, 223, 0.68)')
  })

  it('Given an explicit opacity override, should use it instead of the colour\'s own alpha', () => {
    expect(toWidgetColor('rgba(236,232,223,0.68)', 0.9)).toBe('rgba(236, 232, 223, 0.9)')
  })

  it('Given an unsupported colour format, should throw rather than silently render black', () => {
    expect(() => toWidgetColor('mediumseagreen')).toThrow(/unsupported color format/)
  })
})
