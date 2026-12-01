import { describe, expect, it } from 'vitest'
import { splitColorAlpha } from './split-color-alpha'

describe('[splitColorAlpha]', () => {
  it('Given a 6-digit hex colour, should return its numeric components with opacity 1', () => {
    expect(splitColorAlpha('#ece8df')).toEqual({ r: 236, g: 232, b: 223, opacity: 1 })
  })

  it('Given an rgba() string, should split the colour and alpha apart', () => {
    expect(splitColorAlpha('rgba(236,232,223,0.28)')).toEqual({ r: 236, g: 232, b: 223, opacity: 0.28 })
  })

  it('Given an rgb() string with no alpha, should default opacity to 1', () => {
    expect(splitColorAlpha('rgb(236,232,223)')).toEqual({ r: 236, g: 232, b: 223, opacity: 1 })
  })

  it('Given rgba() with spaces around the components, should still parse', () => {
    expect(splitColorAlpha('rgba( 176, 125, 87, 0.3 )')).toEqual({ r: 176, g: 125, b: 87, opacity: 0.3 })
  })

  it('Given an unsupported colour format, should throw rather than silently render black', () => {
    expect(() => splitColorAlpha('mediumseagreen')).toThrow(/unsupported color format/)
  })
})
