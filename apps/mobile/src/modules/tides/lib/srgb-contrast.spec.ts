import { describe, expect, it } from 'vitest'
import {
  contrastRatio,
  hexToRgb,
  relativeLuminanceOf,
  sourceOverComposite,
} from './srgb-contrast'

const BLACK = hexToRgb('#000000')
const WHITE = hexToRgb('#ffffff')

describe('[srgb-contrast]', () => {
  it('Given a hex colour, should read its three channels', () => {
    expect(hexToRgb('#181a26')).toEqual([24, 26, 38])
    expect(WHITE).toEqual([255, 255, 255])
  })

  it('Given the two extremes, should return the luminances the sRGB formula is defined by', () => {
    expect(relativeLuminanceOf(BLACK)).toBe(0)
    expect(relativeLuminanceOf(WHITE)).toBeCloseTo(1, 10)
  })

  it('Given black against white, should return the 21:1 ceiling the WCAG scale tops out at', () => {
    expect(contrastRatio(relativeLuminanceOf(WHITE), relativeLuminanceOf(BLACK))).toBeCloseTo(21, 6)
  })

  it('Given a colour against itself, should return no contrast at all', () => {
    const luminance = relativeLuminanceOf(hexToRgb('#2a1f15'))

    expect(contrastRatio(luminance, luminance)).toBe(1)
  })

  it('Given a fully opaque source, should replace the backdrop; given a fully transparent one, should leave it', () => {
    expect(sourceOverComposite(BLACK, WHITE, 1)).toEqual([255, 255, 255])
    expect(sourceOverComposite(BLACK, WHITE, 0)).toEqual([0, 0, 0])
  })

  it('Given a half-alpha source, should sit at the midpoint of the two colours', () => {
    expect(sourceOverComposite(BLACK, WHITE, 0.5)).toEqual([127.5, 127.5, 127.5])
  })
})
