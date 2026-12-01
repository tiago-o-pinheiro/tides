import { describe, expect, it } from 'vitest'
import { ORB_LAYERS, glowStopsFor, splitRgba } from './orb-layers'

describe('[splitRgba]', () => {
  it('Given an rgba colour, should separate the opaque rgb from its alpha', () => {
    expect(splitRgba('rgba(202,164,94,0.32)')).toEqual({ rgb: 'rgb(202,164,94)', alpha: 0.32 })
  })

  it('Given a colour that is not rgb, should refuse it', () => {
    expect(() => splitRgba('#caa45e')).toThrow()
  })
})

describe('[ORB_LAYERS]', () => {
  it('Given the five word slots, should resolve the families in word order', () => {
    expect(ORB_LAYERS.map((layer) => layer.core)).toEqual([
      '#caa45e',
      '#7da691',
      '#a8b1b9',
      '#b07d57',
      '#7b8a9a',
    ])
  })

  it('Given the palette glow alphas, should keep them per family', () => {
    expect(ORB_LAYERS.map((layer) => layer.glow.alpha)).toEqual([0.32, 0.3, 0.24, 0.3, 0.28])
    expect(ORB_LAYERS.map((layer) => layer.halo.alpha)).toEqual([0.5, 0.45, 0.4, 0.45, 0.45])
  })
})

describe('[glowStopsFor]', () => {
  it('Given the neutral family, should multiply its glow alpha into the four stop opacities', () => {
    const neutral = ORB_LAYERS[2]
    if (neutral === undefined) throw new Error('missing neutral layer')

    expect(glowStopsFor(neutral)).toEqual([
      { offsetPercent: 0, opacity: 0.132 },
      { offsetPercent: 22, opacity: 0.096 },
      { offsetPercent: 50, opacity: 0.0288 },
      { offsetPercent: 100, opacity: 0 },
    ])
  })
})
