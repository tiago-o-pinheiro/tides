import { describe, expect, it } from 'vitest'
import { resolveWidgetSize } from './resolve-widget-size'

describe('[resolveWidgetSize]', () => {
  it('Given a width under 250dp, should resolve small regardless of height', () => {
    expect(resolveWidgetSize({ width: 249, height: 500 })).toBe('small')
  })

  it('Given the small floor (110x110), should resolve small', () => {
    expect(resolveWidgetSize({ width: 110, height: 110 })).toBe('small')
  })

  it('Given the 4x2 target at its nominal 250x110, should resolve medium', () => {
    expect(resolveWidgetSize({ width: 250, height: 110 })).toBe('medium')
  })

  it('Given the 4x3 target at its nominal 250x180, should resolve large rather than fall back to the 4x2 composition', () => {
    expect(resolveWidgetSize({ width: 250, height: 180 })).toBe('large')
  })

  it('Given a two-row widget on a launcher that over-reports its cell, should still resolve medium up to the 2.5-row mark', () => {
    expect(resolveWidgetSize({ width: 330, height: 144 })).toBe('medium')
    expect(resolveWidgetSize({ width: 330, height: 145 })).toBe('large')
  })

  it('Given width 250 and height 250, should resolve large', () => {
    expect(resolveWidgetSize({ width: 250, height: 250 })).toBe('large')
  })

  it('Given a width and height well past the large floor, should resolve large', () => {
    expect(resolveWidgetSize({ width: 350, height: 350 })).toBe('large')
  })

  it('Given width just under the large-eligible floor at 249, should resolve small even at great height', () => {
    expect(resolveWidgetSize({ width: 249, height: 350 })).toBe('small')
  })
})
